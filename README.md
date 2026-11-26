# Pelican Across Ten Worlds

A 90-second, 1920×1080 seamless looping animated art piece written in **100% pure JavaScript** — zero images, zero audio samples, zero fonts, zero external libraries.

Every brushstroke, paper texture, pelican/bicycle frame, and synthesized musical note is generated live in a single self-contained HTML file (~342 KB) using **HTML5 Canvas 2D** and the **Web Audio API**.

Inspired by [@chetaslua’s](https://x.com/chetaslua/status/2121885449509851415) multi-style pelican animation and recreated from scratch in one run using Antigravity (Gemini 4 Neon, 1 coordinator + 5 parallel subagents).

![Contact sheet of all 10 worlds](out/contact_sheet.png)

## The 10 Worlds (Seamless Loop)

As the pelican rides left to right, each world is separated by a procedural **torn-paper seam** (`ctx.clip()`) that slices right through the pelican and bicycle so the outgoing half renders in the previous medium while the incoming half renders in the next:

![Torn-paper dual-medium seam crossings](out/seams.png)

1. **Crayon Morning** (*Joyful*) — wax-crayon sky, rainbow, smiling sun, bouncy marimba
2. **Sketchbook Meadow** (*Curious*) — spiral notebook graphite & soft wash, curious rabbit, flute
3. **Gouache Market** (*Lively*) — cut-paper European cobblestone market, waving fishmonger, folk accordion
4. **Woodblock Ridge** (*Determined*) — high-contrast linocut mountain climb, carved sun, driving plucks
5. **Charcoal Tempest** (*Tense*) — monochrome storm, lightning, wind-bent trees, rain & thunder
6. **After-Rain Willows** (*Relief*) — pastel watercolor puddles & rainbow, weeping willows, harp
7. **Folk Tapestry** (*Festive*) — Madhubani & Warli mural, Trees of Life, river fish, tabla
8. **Impasto Sunset Coast** (*Triumphant*) — thick oil brushwork, golden sea, lighthouse, soaring brass
9. **Nocturnal Harbor** (*Cozy*) — glowing amber streetlamps, harbor reflections, black cat, music box
10. **Chalkboard Cosmos** (*Wondrous*) — chalk stars, owl, pelican-bike constellation, glockenspiel → loops seamlessly back to #1

## Watch / Play

- Open `index.html` (or `dist/index.html`) directly in any modern browser and click **Play**.
- **Controls:** `Space` play/pause · `←` / `→` jump worlds · `R` restart · `M` mute · `H` toggle HUD.

## Build & Render

```bash
# Bundle src/*.js + src/worlds/*.js -> dist/index.html
node build.js

# Render headless Chromium contact sheet (out/contact_sheet.png, out/seams.png)
node tools/capture.js

# Render full 90s 1080p 24fps MP4 with synced Web Audio track
node tools/render_mp4.js
```

## License

MIT
