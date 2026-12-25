# SUNDRIFT — Solar Skyway Endless Racer

**SUNDRIFT** is an open-source, browser-based 3D endless hover-racer built with **Three.js**, **TypeScript**, and **Vite**. Pilot five sculpted hover-aircraft across **six iconic world cities** — with zero external 3D models, zero downloaded texture packs, and zero database required.

**[Play Live](https://sundrift-game.netlify.app/)** · **[Source Code](https://github.com/RavikishanSingh/SUNDRIFT)** · Built by **[Ravikishan Singh](https://portfolio-ravik.netlify.app/)**

![SUNDRIFT Home Screen — Paris Seine](./docs/screenshots/home.png)

---

## Screenshots

| New York Skyway | India Heritage |
| :---: | :---: |
| ![New York Skyway](./docs/screenshots/city-newyork.png) | ![India Heritage](./docs/screenshots/city-india.png) |

| Track Selection & Challenges | Live 3D Hangar (`BAY-01`) |
| :---: | :---: |
| ![Track Selection](./docs/screenshots/tracks.png) | ![Live 3D Hangar](./docs/screenshots/hangar.png) |

| Field Guide | Stats, Records & Settings |
| :---: | :---: |
| ![Field Guide](./docs/screenshots/guide.png) | ![Stats & Settings](./docs/screenshots/stats.png) |

---

## World Tour — 6 Procedural Cities

Every skyline, monument, bridge, tree species, and natural wonder is built procedurally in code using shared geometries, curved-horizon shaders, and city-specific weather particles & musical scales:

| City | Track Mode | Multiplier | Key Landmarks & Nature | Weather & Scale |
| :--- | :--- | :---: | :--- | :--- |
| **New York Skyway** | `newyork` | `1.25×` | Empire State, Chrysler, Flatiron, Statue of Liberty beacon, Suspension Bridge, Central Park maple & birch autumn groves | Mist · Minor Pentatonic |
| **London Thames** | `london` | `1.2×` | Big Ben, Tower Bridge, London Eye, The Shard, The Gherkin, St. Paul's, Georgian brick terraces, Kew Conservatory + red double-decker bus, White Cliffs, London Plane trees | Slanted rain · Dorian |
| **India Heritage** | `india` | `1.25×` | Taj Mahal & arched wings, India Gate, Hawa Mahal, Qutub Minar, Lotus Temple, Gateway of India, Chhatri pavilions, Sacred Banyan Grove, lotus pond & ghats, Gulmohar flame trees, palms & cypresses | Marigold · Bhairav |
| **Tokyo Neon** | `classic` | `1.0×` | Tokyo Tower, Skytree, Torii gate, 5-tier Pagoda, Shibuya neon towers, Mt. Fuji horizon, Arashiyama Bamboo Grove & sakura trees | Sakura petals · Hirajoshi |
| **Dubai Gold** | `sunset` | `1.35×` | Burj Khalifa, Burj Al Arab sail, Dubai Frame, Museum of the Future torus ring, Palm Islands, golden Desert Oasis dunes & date palms | Desert dust · Phrygian Dominant |
| **Paris Seine** | `zen` | `0.75×` *(Auto-Shield)* | Eiffel Tower, Arc de Triomphe, Louvre Pyramid, Notre Dame, Sacré-Cœur Basilica, Haussmann facades, Provence lavender gardens & cypresses | Pollen · Lydian |

---

## How to Play

Your aircraft cruises forward across an elevated three-lane solar viaduct while speed ramps smoothly with distance and combo flow. Collect **Sun Shards** in unbroken **Energy Chains**, fly through rotating **Sky Rings**, blast through **Sonic Boom Zones**, choose **Branching Skyway Routes**, carve banked **Aero Drift** curves, outlast or KO **Rival Boss Drones**, ride **chevron Boost Pads**, break the **Sonic Boom** barrier above `200 km/h`, and chase your personal **Ghost Rival** path.

First-time players automatically start with an interactive **4-step Flight Training** run (`Steer → Jump → Duck → Boost & Smash`) that awards **+50 bonus shards** on completion (replayable anytime from **GUIDE**).

### Controls

| Action | Keyboard | Touch / Mobile | Gamepad / Controller |
| :--- | :--- | :--- | :--- |
| **Switch Lane** | `A` / `D` or `←` / `→` *(hold for 2nd lane)* | Chainable Swipe or `◀` / `▶` | Left Stick / D-pad |
| **Jump** | `W` / `↑` or `Space` | Swipe Up or `▲` | `A` / D-pad Up |
| **Duck / Fast-Drop** | `S` / `↓` | Swipe Down or `▼` | `B` / `LT` / D-pad Down |
| **Overdrive Boost** | `Shift` / `E` | Double-tap canvas or Boost Bar | `RB` / `RT` |
| **Cockpit / Chase View** | `C` | Top-right Eye Button | `Y` |
| **Pause / Resume** | `P` / `Esc` | Top-right Pause Button | `Start` |
| **Mute / Unmute** | `M` | Audio Toggle Button | — |
| **Quick Restart** | `R` / `Space` (Game Over) | Play Again Button | — |

> Mobile players get subtle tactile **haptic vibration**, chainable thumb-glide swipes, and double-tap boost — and can customize **Layout** (`Split` / `Swapped` / `Center`), **Size**, **Spacing**, **Height**, **Margin**, and **Opacity** with a live preview bar inside **STATS → TOUCH CONTROLS**.

### Hazards

| Hazard | Visual Cue | Best Move |
| :--- | :--- | :--- |
| **Jersey Barrier** | Low orange barrier with upward `▲` chevrons & strobes | **Jump** over (or smash in Overdrive) |
| **Blast Gantry** | Tall crimson wall with `◀ ✕ ▶` sign & warning dome | **Dodge** lanes for Close Call bonuses |
| **Solar Truss Gate** | Overhead gantry with teal `▼` scan curtain | **Duck** underneath |
| **Plasma Pulse Gate** | Dual mid-height pink laser beams | **Jump over** or **duck under** |
| **Patrol Drone** | Twin-rotor drone with sweeping red ground scanner ring | **Track** its arc and take the open lane |
| **Energy Supply Pod** | Glowing gold bolt crate stack | Hit a Boost Pad / **Overdrive** and **smash** |

### Gameplay Features — Cockpits, Weather, Curves, Bosses & Replay

- **First-Person 3D Cockpit Mode** (`C` key, HUD eye button, or **HANGAR → `COCKPIT`** live interior preview):
  - All **5 aircraft** feature completely distinct 3D interiors, procedural PBR materials (diagonal twill carbon fiber, brushed titanium, mahogany/brass, pearl lacquer, perforated Alcantara), articulated **pilot hands & flight-suit arms**, tactile illuminated console buttons, and bespoke live `512×220` **OLED speedometer OS displays**:
    - **Valkyrie MK-I** — Military green CRT scanline tape HUD, 4 live analog dial needles (`KTS`, `ALT`, `BST`, `G-LD`), missile-guard boost button, right-hand HOTAS stick + left throttle hand.
    - **Zephyr Dart** — Minimal F1 monocoque halo, visible nose pitot & swept canards, italic motorsport telemetry, butterfly yoke with live mini-LCD, 9-LED RPM shift strip & flickering carbon paddle shifters.
    - **Solaris Ring** — Frameless pearl-white dome crescent, concentric bioluminescent orb OS, capacitive touch-orb pads, plasma-tethered floating double-ring gyro yoke.
    - **Titan Horizon** — Armored brushed-titanium & walnut/brass bridge, 3-screen panoramic suite (`TCAS RADAR` + ADI attitude ball + `FLUX CORE`), overhead toggle panel, twin brass thrust levers.
    - **Apex Tri-Jet** — Faceted stealth diamond carbon cockpit, gold-iridescent sawtooth bow, gull-wing 4-zone hex array, triple split throttle & glowing magenta/cyan hyper-yoke.
  - Enhanced with **windshield weather & warp spark streaks**, **dynamic sky/sun/lightning interior rim lighting**, a **floating 3D holographic pitch ladder & drift-charge arc**, **G-force head pushback**, and a real-time trigonometric **frustum-fitted responsive solver** for ultrawides, desktop, tablets, landscape & portrait phones.
- **Dynamic Gameplay Weather Events**: Mid-run cycling through **Crosswind** (real lateral drift push), **Electrical Storm** (darkened slate sky, heavy rain, lightning flashes & thunder), **Sandstorm** (`1.25×` score, dense amber haze), and **Meteor Showers** (`1.2×` score, diagonal shooting stars).
- **Curved Skyway Aero Drift**: Shader-driven sweeping banked curves (`uCurveBendX`, zero extra geometry) every `~260–400m`. Carving through builds **Drift Charge** and releases a **`DRIFT BOOST`** surge + bonus score when exiting the turn.
- **Rival Boss Drone Encounters**: Every `~480m`, a giant twin-rotor **Sky-Interceptor** swoops ahead firing 3 waves of telegraphed lane beams. Survive all 3 waves (`+15 ◆`) or trigger **Overdrive** for an instant **`BOSS KO! (+25 ◆)`** explosion.
- **Energy Chain, Sonic Boom Zones, Perfect Flight & Emergency Eject**:
  - **Energy Chain** — consecutive shards within `1.65s` trigger milestone surges every 5th shard (`×5`, `×10`, `×15`…).
  - **Sonic Boom Zones** — glowing magenta-cyan speed tunnels granting `+9 m/s`, `2×` score, and `2×` boost recharge.
  - **Perfect Flight Combo** — chains Sky Rings, Close Calls, Energy Chains, and Sonic Zone clears for up to `+45%` score.
  - **Emergency Eject** — 1 recovery save per normal run that blasts upward on an unshielded crash, clears nearby hazards ahead, and grants `2.4s` invulnerability.
- **Branching Skyway Routes**: Color-coded overhead lane gates splitting the track into **SAFE** (emerald), **SHARDS** (gold double-ribbon + jump arc), and **FAST** (magenta elevated ramp + Sonic Boom Zone + Sky Ring + Boost Pad).
- **Cinematic Replay & Video Clip Export**: Game Over **`REPLAY`** replays your last flight with `ORBIT`, `CHASE`, `SIDE`, and `TOP` cameras, `0.5×` Slow-Mo, **`HIGHLIGHT`** jump to your best Close Call, and **`SAVE CLIP`** (`canvas.captureStream()` + `MediaRecorder`) to export a `5.5s` `30fps` WebM video highlight with zero backend.

### Pickups, Sky Rings & Boost

- **Boost Pad** — Instant speed surge and allows smashing Energy Supply Pods.
- **Aegis Shield** *(cyan)* — Blocks 1 crash with shockwave invulnerability (auto-recharges in **Paris Seine**).
- **Solar Magnet** *(amber)* — Pulls nearby Sun Shards smoothly toward your ship.
- **Overdrive** *(magenta)* — Uses 1 controlled 50% charge from the Boost Bar (max 2 stored charges, with cooldown) to surge forward and smash any obstacle.
- **Sky Rings** — Rotating golden-cyan bonus gates spawned along open lanes for combo bumps, score, and boost energy.
- **Close Calls** — Passing narrowly beside hazards builds combos up to **`×8`** and refills boost energy.

---

## Hangar, Progression & Social (Zero Database)

Everything persists locally in `localStorage` or travels directly in the share URL — no backend server or database required:

- **5 Sculpted Aircraft (`HANGAR`)** — All previewable in 360° on the obstacle-free `BAY-01` showcase turntable (including locked crafts):
  - **Valkyrie MK-I** *(starter)* — Balanced delta interceptor.
  - **Zephyr Dart** (`150 ◆`) — High-agility racer.
  - **Titan Horizon** (`320 ◆`) — Twin-boom heavy cruiser with extended shields.
  - **Solaris Ring** (`260 ◆`) — Annular ring-wing glider with high boost efficiency.
  - **Apex Tri-Jet** (`420 ◆`) — Stealth diamond interceptor with triple nozzles.
- **4 Paint Liveries**: *Solar Coral*, *Cerulean Aero*, *Sunset Gold*, and *Obsidian Mint*.
- **5 Unlockable Thruster Trails**: *Cyan Plasma* (free), *Solar Gold* (`60 ◆`), *Sakura Pink* (`90 ◆`), *Emerald Pulse* (`110 ◆`), and cycling *Prism Hyper* (`180 ◆`).
- **3 Persistent Upgrades**: *Shield*, *Magnet*, and *Boost Charge*.
- **Shareable Challenge Links & PNG Score Cards**: Game Over generates a `1200×630` city-themed PNG score card (`HTML5 Canvas` + Web Share API / download fallback) and copies a challenge URL (`?beat=<score>&track=<id>&pilot=<name>`). Beating a friend's link awards **+150 bonus shards**.
- **Ghost Rival Replay**: Automatically saves and replays your personal-best flight path per city as a translucent holographic ship (`sundrift_ghosts_v1`).
- **8 Achievements, 6 Flight Contracts & Daily Challenge**: Date-seeded daily distance targets, career badges, and skill-based single-run **Flight Contracts** (*Clean Airspace*, *Energy Conductor*, *Mach Runner*, *Flawless Rhythm*, *Sky Ring Ace*, *Iron Pilot*) rewarding `+◆100` to `+◆180` shards.
- **Installable Offline PWA**: Includes `manifest.webmanifest` and a network-first Service Worker (`sw.js`) that explicitly bypasses the live global play counter (`abacus.jasoncameron.dev`, now throttled with deduplication & `90s` HTTP `429` backoff).

---

## How It's Built

### Tech Stack

- **Three.js** (`^0.172.0`) — WebGL2 rendering, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `InstancedMesh`, custom GLSL shaders, dynamic `PMREMGenerator` IBL, and post-processing (`EffectComposer`, `UnrealBloomPass`, custom HDR film color-grade `ShaderPass`, `OutputPass`).
- **TypeScript** (`strict` mode) + **Vite** (`^6.1.0`) — Zero-warning TypeScript builds (`~236 kB` gzipped main JS bundle).
- **Web Audio API Studio Engine** — Master `DynamicsCompressor` glue/limiter, procedural `2.0s` stereo **Convolution Reverb** (`ConvolverNode`), tempo-synced dotted-eighth stereo delay send, **sidechain kick pumping**, auto-ducking, **6 evolving 4-bar city soundtracks** (Tokyo, India w/ tabla percussion, Dubai, Paris, London, New York), **per-jet turbine pitch signatures**, weather ambient beds, pressurized **Cockpit Mode canopy muffler**, stereo Doppler Close-Call fly-bys, Mach Sonic Boom crack, and crystalline 3-harmonic shard bells.
- **HTML5 Canvas** — Procedural diffuse, roughness, alpha-cutout, Sobel normal-map textures, cockpit PBR twill carbon / brushed titanium / Alcantara / mahogany maps, live OLED cockpit speed displays, and `1200×630` shareable score cards.
- **MediaRecorder API** — Zero-backend `5.5s` `30fps` WebM replay clip export straight from the Three.js WebGL canvas.

### Rendering & Engineering Highlights

1. **Dynamic Sky-Driven IBL** (`src/game/world/envLighting.ts`) — Generates a procedural `PMREM` cubemap from an offscreen sky dome matching the active city, sun elevation, **Time of Day** (`Auto` / `Day` / `Sunset` / `Night`), and `BAY-01` Hangar softbox rings, rebuilding only when the quantized lighting state changes.
2. **WebGL2 MSAA Post-Processing** (`src/game/gameEngine.ts`) — Multisampled `HalfFloatType` `EffectComposer` target (`4×` desktop / `2×` mobile) feeding half-res bloom and a single-pass film contrast / split-tone / vibrance / vignette / anti-banding dither grade.
3. **Aerial Perspective, Curved Horizon & Wind Sway** (`src/game/world/curveShader.ts`) — Injects world-space horizon curvature, height-based valley mist, directional Mie sun scatter, and vertex breeze sway into shared materials via `onBeforeCompile`.
4. **Sobel Normal-Map Texture Pipeline** (`src/game/textures.ts`) — Converts procedural height canvases into tangent-space RGB normal maps (`trackNormal`, `rockNormal`, `aircraftNormal`, `cityWindowsNormal`, `masonryNormal`, `heritageNormal`, `barkNormal`) alongside alpha-cutout painted botanical leaf-cluster (`foliageCard`) and pinnate palm frond (`palmFrond`) textures.
5. **Pooled Zero-GC Systems** (`src/game/world/trackManager.ts`, `src/game/particles.ts`, `src/game/world/contrails.ts`) — Recycled 60m track chunks, `userData.shared` geometry guards, adaptive FPS governor, pre-allocated `InstancedMesh` particles/speed lines, and wingtip ribbon contrails.
6. **Smooth Progressive Speed & Anti-Loophole Mechanics** — Smoothstep S-curve speed escalation, asymmetric acceleration/coast-down blending, boost cooldowns, single-charge consumption per activation, coyote time, jump/lane input buffering, and fair non-exploitable tutorial/shield collisions.

### Project Structure

```text
SUNDRIFT/
├── index.html                    # App shell, pages, aerospace HUD, modals
├── package.json                  # Vite, TypeScript, Three.js scripts
├── public/
│   ├── favicon.svg               # SVG app icon
│   ├── manifest.webmanifest      # Installable PWA manifest
│   ├── og-preview.png            # Social share banner (1200×630)
│   └── sw.js                     # Network-first offline Service Worker
├── docs/screenshots/             # Latest UI & city screenshots
└── src/
    ├── main.ts                   # Bootstrap, router, Hangar/Tracks/Guide/Stats UI
    ├── style.css                 # Responsive glassmorphic aerospace CSS
    ├── vite-env.d.ts             # Vite client types
    └── game/
        ├── types.ts              # Crafts, trails, liveries, cities, constants
        ├── storage.ts            # localStorage save & Ghost Rival paths
        ├── achievements.ts       # 8 badges, 6 Flight Contracts & Daily Challenge
        ├── shareCard.ts          # ?beat= links + 1200×630 PNG card generator
        ├── replayRecorder.ts     # Zero-DB WebM replay video clip exporter
        ├── playCounter.ts        # Throttled Abacus global play counter
        ├── biomes.ts             # City & time-of-day atmospheric palettes
        ├── textures.ts           # Procedural PBR, Sobel normals & alpha foliage
        ├── audio.ts              # Adaptive 6-city soundtrack, reverb & Doppler SFX
        ├── input.ts              # Keyboard, chained swipes, haptics & Gamepad API
        ├── particles.ts          # Pooled InstancedMesh particles & streaks
        ├── gameEngine.ts         # Loop, physics, drift, boss, MSAA, replay & HUD
        └── world/
            ├── curveShader.ts    # Horizon curve, drift bendX, mist & wind sway
            ├── envLighting.ts    # Procedural sky-dome PMREM IBL builder
            ├── skyAndWater.ts    # GLSL sky/clouds, ocean, weather & meteors
            ├── contrails.ts      # Wingtip ribbon contrails & shockwaves
            ├── cockpit.ts        # 5 unique 3D cockpits, hands, live OS & holo HUD
            ├── bossDrone.ts      # Giant Rival Sky-Interceptor Boss Drone
            ├── props.ts          # 5 aircraft, BAY-01 Hangar, Sonic Zones & gates
            ├── cityProps.ts      # 6 world cities, landmarks & botanical trees
            └── trackManager.ts   # Chunks, Branching Skyways & pattern director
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

To type-check and build for production:

```bash
npm run build
npm run preview
```

---

## Author

Built by **[Ravikishan Singh](https://portfolio-ravik.netlify.app/)**

## License

Released under the [MIT License](./LICENSE).
