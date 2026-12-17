# Blind Path Architecture

## Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Canvas 2D API
- Web Audio API

No package manager, build step, framework, or backend is required.

## Architecture Overview

The project is a static web game.

```text
index.html    page structure, HUD, splash, panels, touch controls
styles.css    responsive layout, glass UI, splash + toast, animations
src/main.js   the whole game
```

`index.html` defines the canvas, the opening splash, the top status bar, the action buttons (sound, lantern pulse, restart), the completion panel, the onboarding toast, and the touch D-pad.

`styles.css` handles responsive layout, the glass-like interface panels, the opening splash animation, the onboarding toast (positioned under the lantern button), the lantern "hint" animation, and the overall visual tone.

`src/main.js` owns the full game:

- seeded maze generation (recursive backtracking plus a few loops)
- distance-targeted exit selection (guarantees a reachable route)
- fog-of-war reveal state with permanent discovery
- movement, collision, and a smoothed follow camera
- canvas rendering with firefly-driven per-tile lighting
- dark dimensional walls vs. a glowing floor path
- additive bloom, drifting ambient particles, film grain, and a vignette
- the firefly character and the glowing arch
- the opening splash handoff and per-level title cards
- generative ambient music (Web Audio) plus soft pulse / win cues
- a one-time onboarding toast and an adaptive "lost" lantern hint
- per-level benchmark scoring and HUD updates

## Major Design Decisions

### Static-first implementation

A dependency-free static site is the simplest reliable shape for GitLab Pages.

### Canvas rendering

Canvas 2D gives direct control over lighting, reveal animation, fog, glow, the generated maze, and post effects, while keeping the project lightweight.

### Light and depth over flat colour

The maze reads through lighting and form, not hue: walls are dark, raised "stone" blocks; the path is a recessed floor that glows where the firefly's light reaches. This is the single biggest contributor to both readability and atmosphere.

### Monochromatic per-level palettes

Each of the six levels lives in one hue family (lilac, jade, violet, blue, teal, rose). Keeping the path and the walls in the same hue — separated only by brightness and depth — avoids a loud colour contrast that would make the route too obvious.

### A camera that follows the firefly

On the larger levels the board is bigger than the viewport, so a smoothed follow camera keeps the firefly framed and removes dead space.

### Seeded procedural mazes

Each level is generated from a seed using recursive backtracking plus a few extra loops. The exit is chosen as a far reachable cell, which guarantees a valid route. Difficulty is tuned mainly by the ratio of the firefly's vision radius to the maze size, so the light never reveals the whole maze at once and dead-ends stay meaningful. The six finite moods are Glow, Gentle, Quiet, Winding, Deep, and Blind.

### Generative ambient audio

Music is synthesised at runtime with the Web Audio API (no audio files): a soft "felt-piano" voice plays a calm A-Dorian loop built from chord tones, with mandatory rests so it breathes. The whole music bus is gated by a single gain node, so the sound button mutes it cleanly. Short bell-like cues mark the light pulse and the win. Because browsers block autoplay, audio starts on the first user interaction.

### Permanent discovery and gentle help

Discovered geometry stays visible, supporting a calm "remembered path" feeling. A charged light pulse expands visibility; a one-time toast introduces it, and the lantern button nudges a player who is clearly stuck (repeated wall bumps, dead-ends, or idling).

### Scoring

Each level has an expected step count; the game compares the player's steps against it and shows a score plus a benchmark percentile. This is a local calculation, not a live shared leaderboard, because the project is a static site with no backend.

## AI Tooling Used

- **Codex** - requirements review, implementation, UI/UX iteration, testing, documentation, and deployment preparation.
- **ChatGPT / other AI brainstorming** - early idea exploration and comparison of possible game concepts.

## Agent Workflow

1. Read the project requirements.
2. Build a static MVP locally with Codex.
3. Run the game in a browser and review the actual player experience.
4. Iterate on rendering, audio, controls, copy, difficulty, and scoring.
5. Verify key changes with browser checks and static validation.
6. Keep the documentation in sync with the source code.
