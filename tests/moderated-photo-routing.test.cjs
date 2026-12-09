const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");

function loadPhotoHelper(invoke) {
  const source = fs.readFileSync(path.join(root, "lib/moderatedPhoto.ts"), "utf8");
  const script = ts.transpile(source, { module: ts.ModuleKind.CommonJS });
  const exports = {};
  vm.runInNewContext(script, {
    exports,
    require: () => ({ supabase: { functions: { invoke } } }),
  });
  return exports.uploadModeratedPhoto;
}

test("moderation receives the selected bytes and returns only a valid approval", async () => {
  const photo = new Uint8Array([137, 80, 78, 71]).buffer;
  const upload = loadPhotoHelper(async (name, request) => {
    assert.equal(name, "moderate-photo");
    assert.equal(request.body, photo);
    assert.equal(request.headers["x-media-purpose"], "avatar");
    return { data: { status: "approved", path: "approved.png", url: "https://example.invalid/approved.png" } };
  });
  assert.equal((await upload(photo, "avatar")).path, "approved.png");
});

for (const [label, response] of [
  ["rejected", { error: { context: { json: async () => ({ error: "photo_rejected" }) } } }],
  ["unauthenticated", { error: { context: { json: async () => ({ error: "unauthorized" }) } } }],
  ["unavailable", { error: { context: { json: async () => { throw new Error("unavailable"); } } } }],
  ["incomplete approval", { data: { status: "approved", url: "https://example.invalid/photo.png" } }],
]) {
  test(`moderation cannot publish a photo after a ${label} response`, async () => {
    const upload = loadPhotoHelper(async () => response);
    await assert.rejects(upload(new ArrayBuffer(4), "milestone"));
  });
}

test("oversized photos never reach the moderation endpoint", async () => {
  let invoked = false;
  const upload = loadPhotoHelper(async () => { invoked = true; });
  await assert.rejects(upload(new ArrayBuffer(5 * 1024 * 1024 + 1), "avatar"));
  assert.equal(invoked, false);
});

for (const [file, purpose] of [
  ["app/(tabs)/profile.tsx", "avatar"],
  ["components/home/MilestoneTimeline.tsx", "milestone"],
]) {
  test(`${purpose} picker uses the moderation helper and has no direct Storage write path`, () => {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(source.includes(`uploadModeratedPhoto(await response.arrayBuffer(),"${purpose}")`)
      || source.includes(`uploadModeratedPhoto(await response.arrayBuffer(), "${purpose}")`));
    assert.doesNotMatch(source, /\bsupabase\.storage\.from\([^)]*\)\s*\.(?:upload|update|move|copy)\s*\(/);
  });
}
