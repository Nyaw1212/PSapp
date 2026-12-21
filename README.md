# PSapp — Photoshop Preset Browser

A lightweight Adobe Photoshop UXP plugin prototype for browsing color presets in a Lightroom-inspired grid.

## Goals
- Browse color looks with thumbnails and categories.
- Load local .cube LUT presets.
- Preview looks on a downsized representation of the active document.
- Apply selected looks non-destructively where supported.
- Adjust intensity and compare before/after.

## Phase 2
The desktop-browser prototype includes real 1D/3D CUBE LUT previews, original built-in looks, thumbnails at 100% strength, and an adjustable main preview. Photoshop application is not connected yet.

## Browser photo prototype
Open `index.html` in Edge or Chrome. Click **Open photo**, or drag a single JPG, PNG, WebP or Sony ARW onto the preview area. The image is read locally and never sent to a server. Use **Remove** to clear it. Sony ARW uses the largest decodable embedded JPEG preview with EXIF orientation preserved. Full-resolution RAW processing and RAW controls are not supported yet. Click **Import CUBE presets** to select multiple .cube files. Click a thumbnail to preview its color grade, use Intensity to mix the effect, and Show before to compare. Imported presets last for the current browser session. Standalone 1D or 3D CUBE tables are supported; combined tables are rejected. Preview assumes standard display RGB (not a camera-log conversion), with a 1200 px main grading preview and 200 px thumbnails. Source files are never modified. This feature targets standard desktop browsers; Photoshop UXP integration is planned separately.

## Getting started
1. Install the Adobe UXP Developer Tool and Photoshop.
2. Clone this repository.
3. In the UXP Developer Tool, choose **Add Plugin**, select the root manifest.json file, and load the plugin.
4. Open **Plugins → PSapp Presets** inside Photoshop.

## Development roadmap
- [x] Plugin manifest and starter UI
- [x] Searchable and categorized preset cards
- [x] Intensity slider UI
- [x] Local photo picker, drag-and-drop, and image preview (browser)
- [x] Sony ARW embedded JPEG preview and orientation
- [x] CUBE parser, color interpolation, and file import
- [x] Generate actual photo thumbnails and compare graded previews in browser
- [ ] Apply a Color Lookup adjustment layer via Photoshop API
- [ ] Saved favorites and preset library
- [ ] Support XMP where feasible

Do not package third-party LUT files without verifying license and redistribution permissions.
