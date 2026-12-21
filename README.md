# PSapp — Photoshop Preset Browser

A lightweight Adobe Photoshop UXP plugin prototype for browsing color presets in a Lightroom-inspired grid.

## Goals
- Browse color looks with thumbnails and categories.
- Load local .cube LUT presets.
- Preview looks on a downsized representation of the active document.
- Apply selected looks non-destructively where supported.
- Adjust intensity and compare before/after.

## Phase 1
This initial repository contains a working UXP **UI scaffold**. Preset cards are placeholders: it does not yet parse LUT files or apply edits in Photoshop. Those capabilities are planned for subsequent phases.

## Getting started
1. Install the Adobe UXP Developer Tool and Photoshop.
2. Clone this repository.
3. In the UXP Developer Tool, choose **Add Plugin**, select the root manifest.json file, and load the plugin.
4. Open **Plugins → PSapp Presets** inside Photoshop.

## Development roadmap
- [x] Plugin manifest and starter UI
- [x] Searchable and categorized preset cards
- [x] Intensity slider UI
- [ ] CUBE parser, color interpolation, and file import
- [ ] Generate real document thumbnails
- [ ] Apply a Color Lookup adjustment layer via Photoshop API
- [ ] Saved favorites and preset library
- [ ] Support XMP where feasible

Do not package third-party LUT files without verifying license and redistribution permissions.
