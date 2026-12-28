# YASHWANT WORLD – V3.1 Bug-fix build

Mobile-friendly 3D open-world browser driving game.

## Included files
Upload all project files together to the root of the same GitHub Pages repository:
- `index.html` – menus, game screen, settings and privacy information
- `game.js` – city, player, traffic, vehicles, missions, weather and day/night
- `extras.js` – horn, local-device music player, trip meter and badges
- `gta.js` – police chase, turbo, rain, night lighting and billboards
- `style.css` – mobile controls and screen styling
- `README.md` – this guide
- `YWR_Protagonist.glb` – the new static 3D player model (loaded by `game.js`)

## V3.1 fixes
- Fixed weather lighting so fog/rain no longer repeatedly reduces sunlight every frame.
- Connected the Settings volume slider to locally selected Radio music.
- Radio playback pauses when leaving active gameplay or opening a menu.
- Kept the existing vehicles, pedestrian characters, traffic, police, turbo, weather, map, missions, rewards, badges and save data.

## Publish / update on GitHub Pages
1. Open your `yashwant-world` repository.
2. Upload/replace all six files in the repository root.
3. Commit the changes.
4. Open the published game and refresh. If an older version remains, clear that site's cached data or try a private browser tab.

## Controls
- Mobile: on-screen buttons; drag on the game view to rotate the camera.
- Desktop: WASD or arrow keys; Space for brake; F to enter/exit a nearby vehicle; Q/E to rotate camera.
- Choose a vehicle from the garage.

## Privacy and requirements
- Progress/settings are stored in this browser's local storage.
- Radio audio files are selected and played locally; they are not uploaded by this game.
- Three.js is loaded from cdnjs, so an internet connection is required.
- This is a browser game, not a verified native Android app. Test on your phone after publishing.


## YWR Protagonist character
- `YWR_Protagonist.glb` is loaded as the main player model when available. Keep it in the same repository root as `index.html` and `game.js`.
- If the GLB fails to load, the built-in procedural character remains as a fallback.
- The supplied GLB is static and is not rigged/skinned; Idle, Walking and Running animation clips are not included yet. The existing game movement controls still move the player.


## V5 multiplayer update
- Online room supports up to 4 players total: 1 host and up to 3 guests.
- Host creates a five-character room code; guests enter that code to join.
- The game uses PeerJS over the internet. Wi-Fi/Hotspot without internet (offline LAN multiplayer) is not implemented in this build.
- All original game scripts and features are retained.
