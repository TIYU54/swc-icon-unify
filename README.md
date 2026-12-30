# Icon Unify (swc-icon-unify)

**One clean icon language for SiYuan.**

Swap the icons of other plugins, SiYuan's own top bar & dock buttons and the Windows title-bar buttons in one click: **111 hand-crafted icons × 7 packs**, from minimal line icons to two-tone hand-drawn sets — batch switch, live apply, restore anytime.

- **Seven packs, one click**: Line / Solid / Duotone / Pixel / Hand-drawn / Solid hand-drawn / No-line hand-drawn, 111 icons each
- **Three line styles**: Thin / Standard / Bold with uniform round caps and joins
- **Zero-config auto matching**: new plugins and native buttons are picked up automatically; neutral cube fallback, always overridable
- **Per-item control**: toggle, pick an icon, or restore auto for every plugin and native icon
- **Non-destructive**: the original button stays untouched; disable or uninstall to restore everything
- **Polished details**: light & dark themes, and the Appearance icon follows sun / moon / monitor mode

![Icon Unify overview](./preview.png)

## Pack gallery

![Solid pack](./preview-solid.png)

![Duotone pack](./preview-duo.png)

![Pixel pack](./preview-pixel.png)

![Hand-drawn pack](./preview-hand.png)

![Solid hand-drawn pack](./preview-color.png)

![No-line hand-drawn pack](./preview-noline.png)

## Features

### 1. Batch replacement for top bar & dock

| Scope | What it covers |
| --- | --- |
| Plugin top bar icons | Icon buttons other plugins registered via `addTopBar` |
| Plugin dock icons | Icon buttons other plugins registered via `addDock` |
| Native (system) icons | SiYuan's own top bar buttons (sync, daily note, flash cards, back / forward, plugins, command palette, search, zoom, appearance mode, exit, more…) and native dock items (file, outline, inbox, bookmark, tag, agent chat, graph, global graph, backlink…); on Windows desktop this also covers the title-bar minimize / maximize·restore / close buttons |

- Only standard plugin buttons are touched; custom-HTML buttons (`data-topbar-custom`) are left alone
- Among native buttons, the **main menu** (the text "siyuan" button) is left untouched; the **sync button** now follows the state the kernel writes: ok → cloud-check, error → cloud-error, off → cloud-off, pending → clock, idle → cloud, and yields to the native spinner while syncing
- **Windows title-bar buttons**: the minimize / maximize·restore / close buttons follow the `System icons` scope and the active pack, and can be picked or skipped individually in the settings list; native clicking, hover, snap layouts, double-click maximize and tooltips are preserved, and the middle icon switches automatically between maximize and restore
- Newly installed / late-registered / hot-reloaded plugin buttons and new native SiYuan buttons are detected and replaced automatically
- Non-destructive: the original button DOM is never rewritten; a class hides the original icon and an overlaid `svg` is inserted. Saving layouts, switching themes and clicking the original buttons keep working

### 2. Seven icon packs

| Pack | Drawing | Feel |
| --- | --- | --- |
| Line `line` | Uniform-width strokes, round caps (Thin / Standard / Bold) | Lightest, closest to SiYuan's native icons |
| Solid `solid` | Filled rounded shapes with negative-space cutouts | Heaviest, most visible at small sizes |
| Duotone `duo` | Solid silhouette at 30% opacity underneath + line strokes at 100% on top | Two depth tones: more presence than Line, lighter than Solid |
| Pixel `pixel` | The line icons resampled onto a 16×16 grid into 1-bit bitmaps (pixel on at ≥ 42% coverage), rendered with `crispEdges` | 8-bit retro, noticeably chunky |
| Hand-drawn `hand` | Line paths wobbled by an SVG `feTurbulence` displacement filter, a 2.2 main stroke retraced by an offset 1.25 half-transparent secondary stroke, plus a fixed −4°–4° tilt per icon | Fountain-pen sketch, draft-like |
| Solid hand-drawn `color` | Solid-pack elements colored part by part: main shapes take a vivid saturated modern hue (coral red / bright orange / emerald / teal / cobalt / violet / magenta / amber), while select parts (handles, lenses, dots, highlights) take a slightly brighter accent color, so every icon is a two-tone pairing; wobbled by `feTurbulence`, with an accent-colored offset under-layer (gives single-shape icons their second color), then an ink line-art stroke (same wobble + tilt) on top | Colored-pencil blocks + accent details + pen-inked sketch outline |
| No-line hand-drawn `noline` | Solid hand-drawn without the ink outline: main and accent colored blocks (inner stroke details recolored too), wobbled + tilted, with a 40% accent-colored offset under-layer | Colored-pencil blocks painted twice, no outlines |

With any pack other than Line selected, the "Icon style" card dims (stroke width only applies to the Line pack).

### 3. Stroke style

- **Stroke width**: Thin `1.5` / Standard `1.8` / Bold `2.2`
- **Line cap**: Round / Butt

Every icon is generated from stroke paths on the same 24×24 grid, so changing width or cap updates all icons together.

### 4. Per-item control

Each row is one plugin or one native SiYuan icon; the scope card at the top toggles `Top bar`, `Dock sidebar` and `System icons`:

- Checkbox: untick to keep that item unchanged
- Preview: the icon currently in effect
- Scope tags: `Top bar` / `Dock` / `Top bar · Dock`; native rows carry a `Native` tag and the subtitle `SiYuan native · Top bar / Dock / Window buttons`
- Mode: `Auto` (matched by name) / `Custom` (manually picked)
- **Choose icon**: opens the 111-icon picker
  - Picking an icon saves it as a custom override and applies immediately
  - "Restore auto match" returns to automatic matching


### 5. Search

The search box in the list header filters by Chinese display name, package name (e.g. `swc-gallery`) or native icon name (e.g. `外观模式`, `文档树`).

## Open settings

- **Settings → Marketplace → Downloaded → Icon Unify**, click the gear button
- Or run the command **"打开「图标统一」设置"** from the command palette

## Installation

This is a plain local plugin with no build step. Core files: `index.js`, `index.css`, `plugin.json`, `icon.png`.

1. Copy the whole `swc-icon-unify` folder into `<workspace>/data/plugins/`
2. Reload the SiYuan UI (or restart). When updating an existing install, toggle it off and on under "Downloaded" and reload to make sure the new code is loaded
3. Go to **Settings → Marketplace → Downloaded**, find **图标统一 / Icon Unify** and switch it on

Alternatively, unzip `swc-icon-unify.zip` into `data/plugins/` and do the same.

> If the workspace is synced (S3 / cloud), `data/plugins` will sync to the other device; if it is not enabled automatically there, switch it on under "Downloaded" and reload once.

## Auto-matching rules

1. Built-in table of 30+ well-known plugin packages → icon (e.g. `swc-project-hub → briefcase`, `swc-gallery → gallery`, `siyuan-jsdraw-plugin → pencil`, `siyuan-plugin-publisher → paper plane`, `pinch → target`)
2. Native icons use a built-in map (e.g. `barSearch → search`, `barDailyNote → calendar`, `barSync → cloud check` (switches between cloud check / cloud error / cloud off / clock / cloud by sync state), `barMode → sun/moon`, dock `file → folder`, `outline → list`, `agentChat → bot`, `globalGraph → globe`, `backlink → link`)
3. Keyword fallback over package name / display name / title or original icon name (e.g. `gallery` / `image` → gallery, `exam` / `study` / `learn` → graduation cap, `book` / `read` → book, `cloud` → cloud)
4. Neutral fallback icon: cube

To fine-tune any item, just pick an icon for it in the list.

### The 111 built-in icons

Cube, briefcase, gallery, image, search, type, bookmark, cursor, layers, target, list, palette, graduation, shapes, pencil, import, note, archive, send, app window, home, zap, scroll, sliders, minimize, book open, sparkles, calendar, check square, file text, bot, chart, clock, code, database, folder, music, video, book, tag, link, bell, eye, star, flag, pin, map, rocket, sun, languages, lock, heart, globe, terminal, camera, user, grid, filter, cloud, cloud check, cloud error, cloud off, leaf, arrow left, arrow right, more, moon, monitor, puzzle, logout, graph, mail, message, users, download, upload, trash, edit, plus, close, info, alert, wifi, battery, cart, card, gift, clipboard, refresh, share, compass, win minimize, win maximize, win restore, win close, library, reading, article, ebook, brain, callout, highlighter, toc, draw, box, table, bulb, shield, key, headphones, paperclip.

## Configuration

Saved to `data/storage/petal/swc-icon-unify/swc-icon-unify.json` on first change:

```json
{
  "enabled": true,          // master switch
  "topbar": true,           // replace plugin top bar icons
  "dock": true,             // replace plugin dock icons
  "native": true,           // replace SiYuan native top bar / dock icons
  "pack": "line",           // icon pack: line / solid / duo / pixel / hand / color
  "iconStyle": "standard",  // line-pack style: thin / standard / bold
  "stroke": 1.8,            // 1.5 / 1.8 / 2.2 (follows the style preset, no need to edit)
  "round": true,            // fixed true (round caps + joins)
  "excluded": ["swc-icon-unify"],  // plugin package names or native keys to skip
  "overrides": {            // per-item icon: plugin package name / native key -> icon key
    "siyuan-plugin-unsplash-cover": "rocket",
    "sys:topbar:barSearch": "rocket",
    "sys:win:close": "winClose"
  }
}
```

- Plugin keys are package names (e.g. `swc-gallery`)
- Native keys are `sys:topbar:<button id>` (e.g. `sys:topbar:barSearch`), `sys:dock:<data-type>` (e.g. `sys:dock:file`), or Windows window buttons `sys:win:<min|max|restore|close>`
- Values are any of the 111 icon keys (`cube`, `briefcase`, `gallery`, `rocket`…), written automatically when you pick in the panel

## Implementation notes

- Single-file `index.js` (CommonJS) + `index.css`, no dependencies, no build
- A `MutationObserver` watches top bar / dock changes and coalesces sweeps with a 16 ms timer; `<html data-theme-mode>` and the appearance button's `use` are watched to refresh the mode icon; the sync button gets its own attribute observer so kernel-written `use` and `aria-busy` changes swap the state icon live
- Replacement is overlay-based: add `swc-iu-el` to the button, hide the original icon via CSS, prepend an `svg[data-iu-svg]`; restore removes only our SVG and the class. The original DOM stays intact (the kernel reads `use` `xlink:href` when saving layout and rewrites it for sync / theme changes)
- Plugin top bar ownership is resolved from `id="plugin_<pkg>:<id>"`; plugin dock ownership from each plugin instance's `docks` keys; remaining top bar / dock icons are treated as SiYuan native icons
- Generated SVGs set inline `fill:none; stroke:currentColor` so SiYuan's global `svg{fill:currentColor}` does not fill the line icons
- Windows title-bar buttons are not DOM nodes — Electron draws them in the native Window Controls Overlay. The plugin sets the native symbol color to transparent via `setTitleBarOverlay` (keeping the native hit areas and hover feedback), then paints the minimize / maximize·restore / close icons in an overlay at the top-right following the active pack; it also rewrites SiYuan's own `setTitleBarOverlay` symbol color while active, refreshes on theme / focus / maximize changes, and restores the native symbol color and removes the overlay on disable or uninstall

## Compatibility

- SiYuan v3.0.0+, desktop / browser-desktop
- Verified on SiYuan v3.9.0 macOS (light theme "Savor"): plugin and native top bar / dock icons replaced, settings panel (native group + native search) and picker work, config auto-saves, restore-auto and toggles work; sync button switches state icons (ok / error / off / pending / cloud) and lets the native spinner show while syncing; main menu untouched; clicking original buttons (including the appearance mode popover) works
- Verified on SiYuan v3.9.1 Windows: the title-bar minimize / maximize·restore / close buttons are replaced with the active pack icons, the settings panel lists four new rows (Minimize / Maximize / Restore / Close window), and disabling the plugin restores the native glyphs; native clicking, hover, double-click maximize and other behaviors are unaffected (on close-button hover the native red highlight with white glyph briefly covers the custom icon)

## Changelog

- **v1.12.0**: Windows title-bar buttons support — the minimize / maximize·restore / close buttons now use the active icon pack, painted in an overlay beneath the native hit areas so clicking, hover, snap layouts and double-click maximize keep working; added four settings rows (Minimize / Maximize / Restore / Close window) with per-item picking and skipping; added 4 companion icons (win minimize / win maximize / win restore / win close) across all seven packs with two-tone pairings for the colored hand-drawn packs; icon library grows from 91 to 111 (4 window controls + 16 new plugin/utility icons: library, reading, article, ebook, brain, callout, highlighter, toc, draw, box, table, bulb, shield, key, headphones, paperclip), and automatic matching now gives reader / TOC / Excalidraw / callout / asset plugins distinct icons instead of sharing one

- **v1.11.0**: native Sync button support — `barSync` is no longer skipped and now follows the state the kernel writes (ok → cloud-check, error → cloud-error, off → cloud-off, pending → clock, idle → cloud), yielding to the native spinner while syncing; added 3 companion icons (cloud-check / cloud-error / cloud-off) across all seven packs (line / solid / duotone / pixel / hand-drawn / solid hand-drawn / no-line hand-drawn) with two-tone pairings for the colored hand-drawn packs; icon library grows from 88 to 91

- **v1.10.2**: icon picker polish — red dot on every icon already in use by another item (tooltip lists who uses it), "红点 = 已被其他项使用" legend in the subtitle; roomier picker grid (760px wide, taller tiles, more spacing) so labels never collide; new borderless 1600×900 showcase image (top brand header removed so it is not cropped in the marketplace); author renamed to 失焦

- **v1.10.1**: refreshed the showcase — new 1600×1000 hero image in the same visual style as Lumen Gallery, rewritten intro and highlights, removed outdated screenshots (old main window, old six-style sheet, 68-icon picker)

- **v1.10.0**: icon library expanded from 68 to 88 with 20 common icons: mail, message, users, download, upload, trash, edit, plus, close, info, alert, wifi, battery, cart, card, gift, clipboard, refresh, share, compass; all seven packs (line / solid / duotone / pixel / hand-drawn / solid hand-drawn / no-line hand-drawn) cover the new icons, the two colored hand-drawn packs get two-tone pairings for them, and auto-matching rules now cover mail, message, users, download, upload, trash, edit, cart, gift, wifi, battery and more

- **v1.9.3**: fixed icon names in the icon picker being clipped in half vertically — explicit line-height and fixed label height on the picker buttons, with button overflow clipping disabled, so SiYuan's global button styles no longer crop the labels

- **v1.9.2**: fixed the seven "Icon pack" buttons overflowing the left settings card (the last "No-line" button spilled outside); the pack switcher now sits in its own full-width card row below the two setting cards, with the seven options evenly filling the row

- **v1.9.1**: dropped the muddy brown-orange, ochre and dull tones in both colored hand-drawn packs for clean vivid modern hues (coral red #E6334A / bright orange #F97316 / emerald #0CA35F / teal #0AA1A8 / cobalt #2B63E3 / violet #7048E8 / magenta #E8338B / amber #F9AE1A; accents half a step brighter: #FFBE33 / #1FC0B8 / #FF6B5E / #4C8DF6 / #9068FF / #22C07D / #FF5FA2 / #FF8A3D), with warm-cool complementary pairings (violet+gold, red+blue, orange+blue, teal+orange…); still deep and saturated, still two-tone

- **v1.9.0**: Solid hand-drawn and No-line hand-drawn get a deeper colored-pencil palette (red #C43C37 / orange #B86A18 / green #1A7F4D / teal #067B7B / blue #1F58BA / violet #5A3FC0 / pink #B33C74 / gold #D9952B) and become **two-tone per icon**: solid-pack elements are colored part by part (main shapes in the primary hue, select parts such as handles, lenses and dots in a slightly brighter accent color), with the offset under-layer switching to the accent color; single-shape icons get their second color from the accent under-layer

- **v1.8.1**: colored-pencil palette deepened one step and more saturated (coral #E0534D, caramel orange #D9862A, jade green #2F9E63, peacock teal #0E9C98, royal blue #2D74DA, grape violet #7B5CE0, berry pink #DB5A92), applied to both Solid hand-drawn and No-line hand-drawn; removes the pale candy look
- **v1.8.0**: new seventh icon pack "No-line hand-drawn" — Solid hand-drawn minus the ink outline: solid blocks filled with the pencil hue (inner stroke details recolored too), wobbled + tilted, with a 35% same-color offset under-layer; the "Icon pack" control becomes Line / Solid / Duotone / Pixel / Hand-drawn / Solid hand-drawn / No-line (slightly tighter button padding); config `pack` accepts `noline`
- **v1.7.0**: "Color hand-drawn" reworked into "Solid hand-drawn" — filled colored solid blocks (keeping negative-space cutouts) distorted by the `feTurbulence` wobble filter, with an ink line-art sketch stroke layered on top; palette switched to 7 bright modern colored-pencil tones (coral red / caramel orange / jade green / peacock teal / royal blue / grape violet / berry pink) replacing the duller low-saturation set; the panel button is renamed "实心手绘", config value stays `pack: "color"`
- **v1.6.0**: new sixth icon pack "Color hand-drawn" — same `feTurbulence` wobble and offset double-stroke retrace as Hand-drawn, but each icon is drawn in one fixed soft colored-pencil hue (7 low-saturation tones, works in light and dark themes); the "Icon pack" control becomes Line / Solid / Duotone / Pixel / Hand-drawn / Color, and previews, picker and live icons follow; config `pack` accepts `color`
- **v1.5.0**: new fifth icon pack "Hand-drawn" — line paths run through an SVG `feTurbulence` + `feDisplacementMap` wobble filter, a 2.2 main stroke is retraced by a slight-offset half-transparent 1.25 stroke, and each icon gets a fixed −4°–4° tilt; the "Icon pack" control becomes Line / Solid / Duotone / Pixel / Hand-drawn, and previews, picker and live icons follow; config `pack` accepts `hand`
- **v1.4.0**: new fourth icon pack "Pixel" — all 68 icons resampled onto a 16×16 grid as 1-bit bitmaps (pixel on at ≥ 42% coverage), drawn as whole-pixel paths with `shape-rendering="crispEdges"`; the "Icon pack" control becomes Line / Solid / Duotone / Pixel, and previews, picker and live icons follow; config `pack` accepts `pixel`
- **v1.3.0**: new third icon pack "Duotone" — all 68 icons rendered in two layers (solid silhouette at 30% opacity + crisp line strokes at 100%); the "Icon pack" control becomes Line / Solid / Duotone, and list previews, icon picker and live top bar / dock icons follow; config `pack` accepts `duo`
- **v1.2.8**: simplified the "Icon style" card — six presets reduced to three (Thin / Standard / Bold), removed the stroke-width and line-cap fine-tuning rows and the "line pack only" hint; old Sharp / Crisp / Light configs fall back to the matching stroke width with round caps
- **v1.2.6**: plugin icon switched to the magic wand design (orange-red wand + chubby yellow star + blue tile)
- **v1.2.5**: new plugin icon — three fanned rounded icon tiles (orange-red front tile with a chubby star)
- **v1.2.4**: plugin icon shapes loosened up — tilted, rounder, friendlier silhouettes
- **v1.2.3**: plugin icon redrawn in a flat layered illustration style (no outlines, bright stacked color blocks, Lordicon-like)
- **v1.2.0**: new second graphic set — **Solid** pack: all 68 icons redrawn as rounded filled shapes with negative-space cutouts (system-solid style); new "Icon pack: Line / Solid" switch in the panel (line style card dims under Solid); list previews and the icon picker follow; config key `pack`
- **v1.1.3**: new "Icon style" presets — Standard / Thin / Bold (round caps & joins) and Sharp / Crisp / Light (butt caps & miter joins); one click restyles the whole set, stroke width & cap remain as fine-tuning and map back to the matching preset; config key `iconStyle`
- **v1.1.1**: settings-panel buttons restyled to match Lumen Gallery (swc-gallery): scope / stroke / cap become the same pill-group buttons (soft gray track, subtle selected pill, hairline dividers); Choose icon / Restore auto use the glass-fill + hairline-border 9px-radius button with soft hover instead of inverting to black
- **v1.1.0**: added native (system) icon replacement (SiYuan native top bar + dock: 11 native top bar buttons + 9 native dock types, unknown native buttons matched from original icon); switched to non-destructive overlay replacement; icons 60 → 68 (arrow left, arrow right, more, moon, monitor, puzzle, logout, graph); panel adds native group, native tag and native search; appearance mode icon follows the theme mode
- **v1.0.0**: first release, replaces other plugins' top bar / dock icons

## Author

失焦