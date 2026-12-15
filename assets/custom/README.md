# Custom Realistic Substitute Asset Guide (`the_substitute_raw.glb`)

Drop your exported AI/humanoid 3D model here as:

```
assets/custom/the_substitute_raw.glb   (or .fbx)
```

Then run one command from the project root:

```bash
npm run substitute:import
```

If the figure faces away from the camera in the game (`?room=main_corridor&demo=grab`), run:

```bash
npm run substitute:import -- --flip-front
```

See the full prompt, Meshy / Tripo3D settings, and Blender automation details in [SUBSTITUTE_CUSTOM_ASSET_GUIDE.md](file:///Users/a1/Desktop/horror-game/docs/SUBSTITUTE_CUSTOM_ASSET_GUIDE.md).
