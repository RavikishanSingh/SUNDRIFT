# SUNDRIFT — Solar Skyway Endless Racer

**SUNDRIFT** is an open-source, web-based 3D endless hover-racer built with **Three.js**, **TypeScript**, and **Vite**. Pilot a customizable solar glider across sunlit sky-causeways suspended over a stylized ocean, weave through six sculpted obstacle types, chain high-speed **Close Call** multipliers, and shift seamlessly across four atmospheric biomes from **Canyon Noon** to **Starlight Dusk**.

![SUNDRIFT Home Screen](./docs/screenshots/home.png)

## Screenshots

| Sunset Sprint Gameplay | Canyon Noon Gameplay |
| :---: | :---: |
| ![Sunset Sprint Gameplay](./docs/screenshots/gameplay-sunset.png) | ![Canyon Noon Gameplay](./docs/screenshots/gameplay-canyon.png) |

| Live 3D Hangar Showcase | Track Mode Selection |
| :---: | :---: |
| ![Live 3D Hangar](./docs/screenshots/hangar.png) | ![Track Mode Selection](./docs/screenshots/tracks.png) |

---

## How to Play

Your glider accelerates continuously down an endless three-lane skyway. Collect **Sun Shards**, ride **chevron Boost Pads**, launch off **sky-bridge ramps**, evade or outsmart obstacles, and build your **Combo Multiplier** (up to **×8**) to chase your highest score.

### Controls

| Action | Keyboard | Touch / Mobile |
| :--- | :--- | :--- |
| **Switch Lane** | `A` / `D` or `←` / `→` | Swipe Left / Right |
| **Jump** | `W` / `↑` or `Space` | Swipe Up |
| **Duck / Fast-Drop** | `S` / `↓` | Swipe Down |
| **Activate Overdrive** | `Shift` / `E` | Tap Solar Boost Bar |
| **Pause / Resume** | `P` / `Esc` | Top-right Pause Button |
| **Mute / Unmute Audio** | `M` | Audio Toggle Button |
| **Quick Restart** | `R` / `Space` (Game Over) | Race Again Button |

### Game Modes (`TRACKS`)

- **Classic Skyway** — Full endless run rotating seamlessly through all 4 biomes (*Canyon Noon → Coral Coast → Amber Sunset → Starlight Dusk*). `1×` score multiplier.
- **Sunset Sprint** — High-tempo golden-hour rush with faster cruising speeds and a `1.35×` score bonus.
- **Zen Cruise** — Relaxed scenic speed with an auto-recharging **Aegis Shield** for chill exploration.

### Obstacles & How to Beat Them

| Obstacle | Visual Cue | Best Move |
| :--- | :--- | :--- |
| **Jersey Barrier** | Sloped concrete barricade with blinking amber strobes | **Jump** over (or smash in Overdrive) |
| **Blast Gantry** | Tall riveted steel wall with rotating amber beacon dome | **Switch lane** early for a Close Call |
| **Solar Truss Gate** | Overhead gantry with rooftop solar panels & cyan scan curtain | **Duck / slide** underneath |
| **Plasma Pulse Gate** | Twin emitters projecting dual pink mid-height beams | **Jump over** OR **duck under** |
| **Patrol Drone** | Twin-rotor drone sweeping a red scanner cone across lanes | **Track** its lateral arc and dodge |
| **Energy Supply Pod** | Strapped amber glowing cargo crate stack | Hit a Boost Pad / **Overdrive** and **smash** through! |

### Power-Ups, Boost & Combos

- **Aegis Shield** *(cyan orb)* — Absorbs 1 crash with a shatter shockwave and brief invulnerability.
- **Solar Magnet** *(amber U-ring)* — Pulls nearby Sun Shards smoothly into your glider along curved arcs.
- **Overdrive Core** *(magenta diamond)* — Instant surge that widens FOV, spawns speed lines, and lets you obliterate obstacles for bonus points.
- **Solar Boost Bar** — Charge energy via shards, Close Calls, and Boost Pads. Once at least **50% charged**, press `Shift` / `E` (or tap the bar) to trigger **Overdrive**.
- **Close Calls** — Passing narrowly beside an obstacle triggers a `+bonus`, adds boost energy, and climbs your combo multiplier up to **`×8`**.

### Hangar, Crafts & Upgrades (`HANGAR`)

Shards collected during every run are banked in local storage (`localStorage`):

- **3 Selectable Craft Classes**:
  - **Valkyrie Mk-I** *(starter)* — Balanced delta interceptor.
  - **Zephyr Dart** *(150 shards)* — Forward-swept razor racer with faster handling & speed.
  - **Titan Horizon** *(320 shards)* — Heavy twin-boom solar cruiser with extended shields & boost charging.
- **4 Paint Liveries**: *Solar Coral*, *Cerulean Aero*, *Sunset Gold*, and *Obsidian Mint* — previewed live on the rotating 3D Hangar turntable.
- **3 Persistent Tech Upgrades**: *Aegis Shield Duration*, *Flux Magnet Range*, and *Solar Capacitor Charge*.

### Quick Pro Tips

- Pressing `S` / `↓` mid-air triggers a **Fast-Drop** slam onto the deck — perfect for lining up a duck gate right after a jump.
- Taking **orange wedge ramps** launches you onto elevated sky-bridge decks loaded with safe bonus shard lines.
- On narrow laptops or integrated GPUs, switch **Graphics Preset** in `SETTINGS` from **High (Bloom + 2K Shadows)** to **Balanced (60fps Laptop)**.

---

## How It's Built

**SUNDRIFT** uses zero external 3D models, zero audio files, and zero runtime game-engine bloat — every mesh, texture, shader, and sound effect is generated procedurally in TypeScript on top of **Three.js**.

### Tech Stack

- **Three.js** (`^0.172.0`) — WebGL2 rendering, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `InstancedMesh`, custom GLSL shaders, `PMREMGenerator` environment lighting, and post-processing bloom (`EffectComposer`, `UnrealBloomPass`, `OutputPass`).
- **TypeScript** (`strict` mode) + **Vite** (`^6.1.0`) — Fast modular bundling and HMR.
- **Web Audio API** — Synthesized SFX and speed-reactive ambient pulse engine.
- **HTML5 Canvas** — Procedural PBR textures (diffuse, bump, and roughness maps).
- **LocalStorage API** — Persistent save data for scores, shard bank, unlocked crafts, upgrades, career stats, and settings.

### Key Engineering Systems

1. **Procedural PBR Texture Pipeline** (`src/game/textures.ts`)
   Synthesizes weathered sandstone slab roadways (with expansion joints, rumble strips, and matching bump/roughness maps), stratified geological cliff rock, brushed aerospace hull plating with rivets, photovoltaic solar cell grids, bolted industrial caution stripes, glowing boost chevrons, and armored supply pod faces.
2. **Atmosphere, Sky Dome & Fresnel Ocean** (`src/game/world/skyAndWater.ts`)
   A custom GLSL sky dome computes smooth vertical gradients, Mie horizon glow, solar disc/corona, and a fading twilight starfield during *Starlight Dusk*. Below the skyway, a custom animated vertex/fragment shader ocean uses screen-space derivative normals (`dFdx`/`dFdy`) for crisp faceted wave sparkle, crest foam highlights, Fresnel blending, and matching distance fog. Flapping low-poly birds and drifting sunlit dust motes add parallax depth.
3. **Environment Reflections & Controlled Bloom** (`src/game/gameEngine.ts`)
   A `PMREMGenerator` bakes an ambient cubemap from `RoomEnvironment` so metallic hulls, cockpit canopies, and solar panels pick up soft sky reflections. Subtle `UnrealBloomPass` (`threshold: 0.92`, `strength: 0.22`) gives thrusters, hazard strobes, shards, plasma beams, and the golden sun a crisp glow without washing out daylight scenes.
4. **Curated Fair Pattern Director & Chunk Recycling** (`src/game/world/trackManager.ts`)
   Seven 60-meter road chunks recycle seamlessly ahead of the player while properly disposing per-instance geometries and materials to keep GPU memory flat. Twelve curated obstacle pattern templates guarantee at least one solvable path on every wave, progressively ramping difficulty across three distance tiers.
5. **Pooled Zero-GC Particle Engine** (`src/game/particles.ts`)
   Uses a pre-allocated `InstancedMesh` pool of 240 particles plus instanced camera-aligned speed streaks for thruster exhaust, shard bursts, landing dust, shield shatters, and crate explosions.
6. **Procedural Web Audio Synthesizer** (`src/game/audio.ts`)
   Generates a speed-modulated hover hum, band-pass noise lane whooshes, pitch-swept jumps/landings, ascending pentatonic shard chimes scaled by combo progress, harmonic boost sweeps, crunchy smash noise bursts, and a toggleable sunlit arpeggio pulse.

### Project Structure

```text
SUNDRIFT/
├── index.html                  # App shell, pre-game pages, race HUD, modals
├── package.json                # Vite, TypeScript, Three.js scripts
├── docs/screenshots/           # Live gameplay & hangar screenshots
└── src/
    ├── main.ts                 # Bootstrap, page router, Hangar/Settings/HUD bindings
    ├── style.css               # Daylight responsive UI & glassmorphic panel styles
    └── game/
        ├── types.ts            # Crafts, liveries, modes, constants, snapshot types
        ├── storage.ts          # Persistent localStorage save/load helpers
        ├── biomes.ts           # 4 daylight/twilight palettes + smooth interpolation
        ├── textures.ts         # Procedural canvas PBR texture generator
        ├── audio.ts            # Procedural Web Audio API SFX & synth pulse
        ├── input.ts            # Buffered keyboard & touch swipe handler
        ├── particles.ts        # Pooled InstancedMesh particles & speed lines
        ├── gameEngine.ts       # Main loop, physics, camera rig, bloom, collisions
        └── world/
            ├── skyAndWater.ts  # GLSL sky dome, ocean shader, clouds, birds, stars
            ├── props.ts        # 3 craft hulls, 6 sculpted obstacles, turbines, cables
            └── trackManager.ts # Chunk pooling, scenery & fair pattern director
```

---

## Run Locally

Requires **Node.js 18+**.

```bash
git clone https://github.com/RavikishanSingh/SUNDRIFT.git
cd SUNDRIFT
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

To type-check and build the production bundle:

```bash
npm run build
npm run preview
```

---

## Author

Built by **[Ravikishan Singh](https://portfolio-ravik.netlify.app/)**

## License

Released under the [MIT License](./LICENSE).
