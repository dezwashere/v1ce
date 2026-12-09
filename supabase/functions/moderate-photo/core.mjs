export const MAX_BYTES = 5 * 1024 * 1024;
export class MediaError extends Error {
  constructor(code, status = 400) { super(code); this.code = code; this.status = status; }
}
export function inspectImage(bytes) {
  if (!(bytes instanceof Uint8Array) || !bytes.length || bytes.length > MAX_BYTES) throw new MediaError('invalid_image_size', 413);
  const ascii = (start, length) => String.fromCharCode(...bytes.subarray(start, start + length));
  let mime, extension;
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) [mime, extension] = ['image/jpeg', 'jpg'];
  else if (bytes.length >= 24 && [137,80,78,71,13,10,26,10].every((v,i) => bytes[i] === v)) {
    [mime, extension] = ['image/png', 'png'];
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let offset = 8; offset + 12 <= bytes.length;) {
      const length = view.getUint32(offset); const type = ascii(offset + 4, 4);
      if (type === 'acTL') throw new MediaError('animated_images_not_supported');
      if (length > bytes.length - offset - 12) throw new MediaError('invalid_image');
      offset += length + 12;
    }
  } else if (bytes.length >= 20 && ascii(0,4) === 'RIFF' && ascii(8,4) === 'WEBP') {
    [mime, extension] = ['image/webp', 'webp'];
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let offset = 12; offset + 8 <= bytes.length;) {
      const type = ascii(offset,4), length = view.getUint32(offset+4,true);
      if (type === 'ANIM' || type === 'ANMF' || (type === 'VP8X' && (bytes[offset+8] & 2))) throw new MediaError('animated_images_not_supported');
      if (length > bytes.length - offset - 8) throw new MediaError('invalid_image');
      offset += 8 + length + (length % 2);
    }
  } else throw new MediaError('unsupported_image');
  return { mime, extension };
}
export function moderationDecision(payload) {
  const result = payload?.results?.length === 1 ? payload.results[0] : null;
  if (!result || typeof result.flagged !== 'boolean') throw new MediaError('screening_unavailable', 503);
  for (const category of ['sexual', 'violence', 'violence/graphic', 'self-harm', 'self-harm/intent', 'self-harm/instructions']) {
    const score = result.category_scores?.[category];
    if (typeof result.categories?.[category] !== 'boolean' || typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 1 || !result.category_applied_input_types?.[category]?.includes('image')) throw new MediaError('screening_unavailable',503);
    if (result.categories[category]) return 'rejected';
  }
  return result.flagged ? 'rejected' : 'approved';
}
export async function readBounded(request) {
  const declared = request.headers.get('content-length');
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > MAX_BYTES)) throw new MediaError('invalid_image_size',413);
  const reader = request.body?.getReader(); if (!reader) throw new MediaError('invalid_image');
  const parts=[]; let size=0;
  try { for (;;) { const {done,value}=await reader.read(); if(done)break; size+=value.length; if(size>MAX_BYTES){await reader.cancel();throw new MediaError('invalid_image_size',413);} parts.push(value); } } finally {reader.releaseLock();}
  const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}return bytes;
}
export async function screenAndPublish(bytes, { scan, publish }) {
  const image = inspectImage(bytes);
  const verdict = moderationDecision(await scan(bytes,image.mime));
  if (verdict !== 'approved') throw new MediaError('photo_rejected',422);
  return publish(bytes,image);
}
