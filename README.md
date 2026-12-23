PC-PORT
A browser-based 3D arena shooter built on Three.js — no installation, no build step, just open and play.

Fight waves of monsters across four themed locations, each with its own enemy roster and boss. Customize your loadout with dozens of weapons, collectible blade skins, ten equipment sets, animated hands, neon outlines, weapon inspection, and aiming — all running entirely client-side.

Features
🎯 Core Gameplay
Wave-based arena combat — survive escalating waves, score points, earn coins, track your best run

Four themed locations, each with unique monsters and bosses:

Bunker — night courtyard · mutants, runners, drones, Pack Leader

Tombs — sunset desert · mummies, scarabs, golems, Pharaoh

Arctic — polar station · frostbitten, wolves, yetis, spirits

Inferno — volcanic temple · imps, hounds, ogres, bats, Fire Spirit

Enemy variety — humanoid grunts, fast runners, heavy brutes, flying drones, bosses, plus location-specific beasts and flyers

Three camera modes — third-person, first-person, top-down

Three difficulty tiers — Easy, Normal, Hardcore

🔫 Weapons & Loadout
Dozens of weapons across three slots:

Primary — SMG, assault rifles, shotguns, sniper rifles, DMR, LMG, crossbow, plasma rifle, minigun, RPG

Secondary — pistols, revolver, Desert Eagle, machine pistol

Melee — knife, kunai, Bowie, stiletto, machete, butterfly knife, tomahawk, karambit

10 collectible sets — Samurai, Cyber, Dragon, Pharaoh, Frost, Pirate, Viking, Cosmos, Demon, Titan — each with a signature sniper, muzzle attachment, unique blade, and color palette

Weapon skins — 12+ finishes (camo, carbon, tiger, ice, toxic, neon, sakura, lava, galaxy, gold, etc.) plus 5 wrap finishes

Knife blade skins — 14 procedurally painted finishes (Damascus, web, tiger, marble, fade, emerald, ruby, sapphire, rainbow, black pearl, gold, etc.)

Neon outlines — 9 options including RGB rainbow mode

Animated hands — 11 hand styles with special geometry and particle effects

12 playable heroes — Fighter, Hazmat, Cyborg, Pirate, Shade, Astronaut, Viking, Knight, Polar, Samurai, Pharaoh, Mech

🎮 Controls & Accessibility
Touch controls — virtual joystick, fire/reload/jump/grenade/zoom/inspect buttons, radar, weapon slots

Full PC support — WASD movement, mouse look, LMB fire, RMB/E aim, Space jump, R reload, G grenade, V camera view, 1–3 weapon slots, F inspect, Esc pause

Aim-down-sights with per-weapon zoom and scope overlay for sniper rifles

Weapon inspection — rotate the model with finger or mouse; animated sequences for guns and knives

Grenades, medkit drops, destructible barrels

⚙️ Tech & Polish
Modular script architecture — data, models, sets, guns, hands, heroes, enemies, world, fx, game, ui

Procedural audio via WebAudio — distinct gunshot sounds per weapon class, hit/headshot/kill feedback, explosions, pickups

Particle effects — muzzle flashes, tracers, enemy projectiles, explosions, impact bursts

Persistent save via localStorage — coins, best score, unlocks, settings, legacy save migration

Settings — aim assist, sound toggle, quality presets (low/mid/high), mouse sensitivity, view mode

Responsive layout — landscape and portrait, safe-area insets for notched devices, reduced-motion support

Lobby showcase — 3D character preview on a rotating podium with weapon/hero/set inspection

Tech Stack
Layer	Technology
Rendering	Three.js r128 (CDN)
Audio	Web Audio API (procedural, no assets)
Storage	localStorage
Styling	Vanilla CSS with custom properties
Fonts	Play & Russo One (Google Fonts)
Build	None — pure static files
Getting Started
Play online
Open index.html in any modern browser (Chrome, Firefox, Safari, Edge).

Requires an internet connection for the Three.js CDN and Google Fonts.

Run locally
bash
git clone https://github.com/H3Y0-3X3/test-.git
cd pc-port
npx serve .
Then open http://localhost:8080.

Controls
PC
Action	Key
Move	W A S D
Look	Mouse
Fire	LMB
Aim	RMB / E
Jump	Space
Reload	R
Grenade	G
Camera view	V
Weapon slots	1 2 3
Inspect weapon	F
Pause	Esc
Touch
On-screen joystick + buttons for fire, reload, jump, grenade, zoom, inspect, camera view, and weapon slots.

Save System
Progress is stored in localStorage under the key bunker17.save.v1. The save includes coins, best score/wave, kills, selected map/difficulty, equipped loadout, owned items, and settings. Legacy saves are migrated automatically on load.

Browser Support
✅ Chrome / Edge (desktop & mobile)

✅ Firefox

✅ Safari (desktop & iOS)

⚠️ Requires WebGL and localStorage

License
MIT — see LICENSE for details.

Credits
Engine — Three.js r128

Fonts — Play & Russo One via Google Fonts

Audio — Procedurally generated with the Web Audio API

Models & textures — All generated in code (no external assets)

PC-PORT — pick your loadout, pick your arena, and survive the waves. 🎮
