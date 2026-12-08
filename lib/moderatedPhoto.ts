import { supabase } from '@/lib/supabase';
const messages: Record<string,string> = {
  unauthorized: 'Please sign in before uploading a photo.',
  photo_rejected: 'This photo cannot be used because it did not pass the safety check. Please choose another photo.',
  screening_unavailable: 'We could not finish checking this photo. It has not been shared. Please try again.',
  invalid_image_size: 'Please choose a photo smaller than 5 MB.',
  unsupported_image: 'Please choose a JPEG, PNG or WebP photo.',
  animated_images_not_supported: 'Please choose a still photo instead of an animated image.',
  too_many_photos: 'Too many photo attempts. Please wait a minute and try again.',
};
export async function uploadModeratedPhoto(body: ArrayBuffer, purpose: 'avatar' | 'milestone'): Promise<{path:string;url:string}> {
  if (body.byteLength > 5 * 1024 * 1024) throw new Error(messages.invalid_image_size);
  const { data, error } = await supabase.functions.invoke('moderate-photo', {
    body, headers: {'Content-Type':'application/octet-stream','x-media-purpose':purpose},
  });
  if(error) {
    let code='screening_unavailable';
    try { const payload=await error.context?.json(); if(typeof payload?.error==='string')code=payload.error; } catch { /* Never fail open. */ }
    throw new Error(messages[code] || messages.screening_unavailable);
  }
  if(data?.status!=='approved'||typeof data.path!=='string'||typeof data.url!=='string')throw new Error(messages.screening_unavailable);
  return {path:data.path,url:data.url};
}
