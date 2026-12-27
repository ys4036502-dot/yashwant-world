# YASHWANT WORLD – V3.1 Bug-fix build

Mobile-friendly 3D open-world browser driving game.

## Included files
Upload all six files together to the root of the same GitHub Pages repository:
- `index.html` – menus, game screen, settings and privacy information
- `game.js` – city, player, traffic, vehicles, missions, weather and day/night
- `extras.js` – horn, local-device music player, trip meter and badges
- `gta.js` – police chase, turbo, rain, night lighting and billboards
- `style.css` – mobile controls and screen styling
- `README.md` – this guide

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
