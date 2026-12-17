# Blind Path

Blind Path is a small meditative maze game.

The player guides a glowing firefly through a mostly hidden labyrinth. Each move reveals nearby paths, walls, and architectural shapes with a soft growth animation. The goal is to reach the glowing arch at the end of the maze.

## Play Online

Playable directly in the browser, no install or sign-in required. (GitHub Pages link goes here once published.)

## Game

- Explore a procedurally generated maze with only a small pool of light around you.
- Your firefly carries the only light: walls are dark stone, the path glows where the light falls.
- Reveal nearby geometry by moving — discovered paths stay remembered.
- Use a charged light pulse to see further when the path feels too quiet.
- Reach the glowing arch and watch the firefly dissolve into light.
- Six monochromatic difficulty moods, each its own colour: Glow, Gentle, Quiet, Winding, Deep, and Blind.
- A smoothed camera follows the firefly; bloom, drifting motes, film grain, and a vignette give it a cinematic frame.
- Calm, generative ambient music with soft cues — no audio files, and it can be toggled off.
- A short hint points to the lantern at the start, and it nudges you if you get stuck.
- Play with arrow/WASD keys, click/tap toward a direction, swipe, or the on-screen pad.
- See a level score and a benchmark percentile after every maze.

## Run Locally

No install is required. This is a static HTML/CSS/JavaScript project.

```bash
python3 -m http.server 4173
```

Then open:

```text
http://localhost:4173
```

You can also open `index.html` directly in a browser.

## Repository Contents

- `index.html` - page structure and game UI.
- `styles.css` - responsive layout and visual system.
- `src/main.js` - maze generation, game loop, rendering, input, and audio.
- `SPEC.md` - game rules, scope, requirements, and acceptance criteria.
- `ARCHITECTURE.md` - technology stack and implementation notes.
- `RETROSPECTIVE.md` - AI-native workflow notes and lessons learned.

## Deployment

The project is a static site with no build step, so it can be served as-is by GitHub Pages (or any static host) directly from the repository root.
