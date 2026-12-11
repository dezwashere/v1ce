# V1CE Coin Master Specification

> Recovery note: reconstructed December 10, 2026 from surviving project sources after the original referenced document could not be recovered from Git history, reflogs, worktrees, or local repository objects. This is a recovered specification, not a claim of byte-for-byte original text.

## Purpose

Define the durable handoff between the reusable Blender coin master, profile-driven personalization, the native SceneKit renderer, and WidgetKit snapshot output.

## Canonical master

- Asset version: `1.0.0`.
- Blender source: `tools/blender/master/v1ce_coin_master.blend`.
- Runtime geometry export: `tools/blender/master/v1ce_coin_master.obj`.
- Runtime material: `tools/blender/master/v1ce_coin_master.mtl`.
- Approved wordmark source: `assets/images/v1ce-wordmark-approved.png`.
- Runtime renderer: SceneKit OBJ/MTL.
- The reusable master contains no user data. Personalized text is applied on-device from profile data.

## Separation of responsibilities

1. The Blender master is reusable geometry/material source and must remain independent of any individual user profile.
2. Profile-driven personalization is applied at runtime; personal fields remain blank in the master profile.
3. WidgetKit output is a rendered snapshot/output layer and must not become the canonical coin master.

## Wordmark and geometry requirement

- The approved V1CE wordmark is the canonical branding reference.
- A review/intermediate build must not be promoted as the verified master until true dimensional V1CE wordmark relief and the native renderer handoff are verified.
- Surviving tooling shows the approved PNG on a beveled rectangular mesh; alpha-to-mesh glyph relief was recorded as a later verification/implementation step. Do not describe that intermediate state as completed dimensional glyph relief.

## Native renderer handoff

- The iOS runtime consumes the versioned coin master through the SceneKit renderer using the OBJ/MTL handoff.
- The versioned runtime asset manifest under `modules/v1ce-coin-renderer/ios/Assets/V1CECoinMaster/1.0.0/` is the native handoff record.
- Lighting is governed by the preserved `v1ce_coin_lighting.json` profile associated with the runtime master.

## Validation

- Preserve the Blender master and exported runtime assets together.
- Validate required object names and body/rim geometry using `tools/blender/validate_v1ce_coin.py`.
- Keep the approved wordmark and lighting profile tied to the versioned runtime asset.
- Verify native rendering before promoting a new master version.
- Verify WidgetKit snapshots independently from master-asset validation.

## Recovery provenance

This specification was reconstructed from:

- `OZZY-CONTINUITY-UPDATE.md` (October 22 requirements).
- `tools/blender/master/manifest.json` and `master-profile.json`.
- `modules/v1ce-coin-renderer/ios/Assets/V1CECoinMaster/1.0.0/manifest.json`.
- the preserved versioned lighting profile and runtime exports.
- `tools/blender/build_v1ce_coin.py` and `validate_v1ce_coin.py`.
- `docs/DESIGN_SYSTEM.md` and `docs/PROJECT_CONTINUITY.md` recovery records.

Where surviving sources distinguish a requirement from a verified implementation, this recovered specification preserves that distinction.
