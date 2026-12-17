# Blind Path Specification

## Concept

Blind Path is a quiet browser maze game. The player guides a glowing firefly and sees only a small part of the labyrinth. As the player moves, nearby walls and paths grow out of the dark and become colored. The objective is to reach the glowing arch.

## Rules

1. The player starts at the entrance of a generated maze.
2. The maze is initially hidden.
3. Moving reveals nearby cells permanently.
4. The player can move only through open path cells.
5. Trying to move into a wall creates a small bump response and does not increase the step count.
6. A light pulse can be used after it is charged.
7. The firefly dissolves into light inside the arch when the level is complete.
8. After the short ending animation, the game shows a level score.
9. The game has six levels: Glow, Gentle, Quiet, Winding, Deep, and Blind.
10. The first level is intentionally small and easy.
11. Later levels increase maze size, path length, and visibility pressure.
12. After the sixth level, the game shows a final score screen.

## Controls

- Arrow keys or WASD move the player.
- Clicking/tapping the maze moves one step toward the clicked direction.
- Swiping across the maze moves one step in the swipe direction.
- Space triggers the light pulse.
- The sound button toggles the music and cues; the lantern and restart buttons are also in the top bar.
- On-screen buttons support pointer and touch input.

## Scope

### In Scope

- Static browser game with no backend.
- Procedurally generated mazes.
- Fog-of-war discovery with permanent reveal.
- Firefly-driven dynamic lighting: dark walls, a glowing path.
- Monochromatic per-level colour palettes.
- A camera that follows the firefly.
- Atmospheric post-processing: bloom, drifting motes, film grain, vignette.
- Firefly player character and glowing arch rendered in canvas.
- Opening splash and per-level title cards.
- Generative ambient music and short cues using the Web Audio API (toggleable; no audio files).
- Onboarding hint and an adaptive "lost" lantern nudge.
- Mouse, touchpad, and touch movement support.
- Per-level score and benchmark percentile.
- Final score after six levels.
- Responsive desktop and mobile layout.
- Project documentation (README, SPEC, ARCHITECTURE, RETROSPECTIVE).

### Out of Scope

- User accounts.
- Online leaderboard.
- Saved runs across devices.
- Multiplayer mode.
- External art or audio assets.

## Functional Requirements

- The game must load in a modern browser from static files.
- The player must be able to move through a valid maze.
- The maze must always have a reachable exit.
- Hidden cells must become visible near the player.
- Revealed cells must remain visible.
- The game must detect completion when the exit is reached.
- The UI must show level, steps, and discovered percentage.
- The UI must show the current difficulty mood.
- The game must show score feedback after each completed level.
- The game must stop after six levels and show a final score.
- The game must be playable without sound.

## Acceptance Criteria

- Opening `index.html` or serving the folder locally shows the game screen.
- Arrow/WASD movement changes the player position on valid paths.
- Walls block movement.
- Previously unseen maze cells animate into view.
- The light pulse expands visibility and then recharges.
- The sound button toggles music and cues off and on.
- When the player repeatedly hits walls or stalls, the lantern button draws attention as a hint.
- Reaching the arch plays the firefly dissolve animation and then displays the completion panel.
- The next level button starts the next maze until level six is completed.
- The final level displays a complete-run score screen.
- The project contains `README.md`, `SPEC.md`, `ARCHITECTURE.md`, and `RETROSPECTIVE.md`.
