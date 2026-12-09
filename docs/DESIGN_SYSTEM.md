# V1CE design system — current baseline, not a redesign
Source: constants/colors.ts, constants/typography.ts, constants/coinFonts.ts, current application. Preserve approved artwork and layouts. New spacing scales and component changes require review; do not invent approved values.
## Brand
Original V1CE wordmark and logo: assets/images/v1ce-wordmark-approved.png, assets/images/v1ce-logo.png. Use original avatar seeds and actual profile photo where available. Do not regenerate or substitute coin/logo/avatar art. Master coin spec referenced by OZZY-CONTINUITY-UPDATE.md is missing at docs/v1ce-coin-master-spec.md; recover approved reference, not a fabricated replacement.
## Existing colors
Light background #F7F7F7, foreground #0A0A0A, card #FFFFFF, border #D9D9D9. Dark background #0A0A0A, foreground #FAFAFA, card #0F0F0F, border #333333. Gold #F5A41A. Existing radius 8. Source of truth constants/colors.ts.
## Existing typography
Bebas Neue display, Space Grotesk body, Inter Black heavy, Inter italic rotating words, Courier Prime mono, Roboto Bold default coin. Coin font registry separate. Known mismatch CoinGrenzeGotisch vs root font loader; DS-14 open.
## Layout and components
Grid Systems in Graphic Design by Josef Muller-Brockmann informs spacing/alignment only. Audit existing screen values and approved references before proposing spacing tokens; no invented redesign. Establish typography sizes/line heights, margin/gutter scale, reusable controls, light/dark and accessibility verification. Preserve user-approved screenshots and test actual device output.
