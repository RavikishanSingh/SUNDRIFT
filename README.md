# SUNDRIFT

An open-source, stylized-realistic **Three.js** endless solar skyway hover-racer built with **Vite + TypeScript**. Race across suspended sky-causeways through four seamless biomes, unlock and customize three glider classes in a live 3D Hangar, dodge six sculpted obstacle types, and deploy straight to Netlify for free.

## Features

- **Pre-Game Multi-Page Hub** over a live 3D world:
  - **Home** — Sunlit skyway hero landing with autonomous glider cruise
  - **Hangar** — Close-up 3D orbital turntable showcase, 3 unlockable craft classes (*Valkyrie Mk-I*, *Zephyr Dart*, *Titan Horizon*), 4 live paint liveries, and 3 shard-funded upgrade tracks (*Aegis Core*, *Flux Magnet*, *Solar Capacitor*)
  - **Tracks** — 3 modes (*Classic Skyway*, *Sunset Sprint*, *Zen Cruise*) with per-mode best scores
  - **Guide** — Controls & obstacle field manual
  - **Settings** — Audio/music toggles, SFX volume, graphics preset (*High* with Bloom + 2K shadows vs *Balanced*), dynamic FOV toggle, and career telemetry stats
- **Procedural PBR Visuals & Living World**:
  - Synthesized canvas diffuse, bump, and roughness maps (sandstone road slabs, stratified mesas, brushed hull plating, photovoltaic solar cells, armored supply pods)
  - `PMREMGenerator` environment reflections + subtle `UnrealBloomPass` post-processing
  - Custom GLSL sky dome with solar halo & twilight starfield + animated Fresnel ocean with wave crests
  - 4 seamless biomes: **Canyon Noon**, **Coral Coast**, **Amber Sunset**, and **Starlight Dusk**
  - Rotating cliffside wind turbines, tilted solar arrays, catenary suspension cables, soaring birds, and drifting sunlit dust motes
- **6 Sculpted Obstacles & Fair Pattern Director**:
  - Concrete Jersey Barrier (*Jump*), Industrial Blast Gantry (*Dodge*), Solar Truss Gate (*Duck*), Plasma Pulse Gate (*Jump or Duck*), Twin-Rotor Patrol Drone (*Track scanner cone*), and Armored Energy Supply Pod (*Smash in Boost/Overdrive*)
- **Zero-Asset Procedural Web Audio**: Speed-reactive hover hum, pentatonic shard chimes, boost sweeps, smash crunches, shield shatter, and optional sunlit arpeggio pulse.

## Controls

| Action | Keyboard | Touch |
| :--- | :--- | :--- |
| Switch Lane | `A` / `D` or `←` / `→` | Swipe Left / Right |
| Jump | `W` / `↑` / `Space` | Swipe Up |
| Duck / Fast-Drop | `S` / `↓` | Swipe Down |
| Overdrive Boost | `Shift` / `E` | Tap Boost Bar |
| Pause / Mute | `P` / `Esc` · `M` | HUD Buttons |
| Quick Restart | `R` / `Space` (Game Over) | Button |

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deploy for Free with GitHub + Netlify

This repository includes a schema-validated [`netlify.toml`](./netlify.toml) configured with `npm run build`, publish folder `dist`, SPA fallback redirects, security headers, and immutable asset caching.

### 1. Clone & Deploy Your Copy

This repo is already live at `https://github.com/RavikishanSingh/SUNDRIFT`.

### 2. Connect to Netlify (Free Tier)

1. Sign in to [Netlify](https://app.netlify.com/) with your GitHub account.
2. Click **Add new site → Import an existing project → GitHub**.
3. Pick `RavikishanSingh/SUNDRIFT`.
4. Netlify automatically detects `netlify.toml` (`npm run build` → `dist/`).
5. Click **Deploy site** — your game is live with free HTTPS, global CDN, and automatic **Deploy Previews** on every Pull Request!

### One-Click Deploy to Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/RavikishanSingh/SUNDRIFT)

## License

[MIT](./LICENSE)
