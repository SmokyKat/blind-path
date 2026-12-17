# Blind Path Retrospective

## AI Tools Used

- **Codex** - requirements review, implementation, UI/UX iteration, testing, documentation, and deployment preparation.
- **ChatGPT / other AI brainstorming** - early idea exploration and comparison of possible game concepts before choosing the maze direction.

The project was intentionally built in an AI-native loop: describe the desired experience, let the AI propose and implement a small version, test it in the browser, then keep tightening visuals, controls, copy, and difficulty with concrete feedback.

## Development Workflow

1. Read the project requirements.
2. Choose a small but complete browser game: a fog-of-war maze with a firefly player.
3. Define the scope: six short levels, static files, no backend, GitLab Pages compatibility.
4. Implement the playable game in vanilla HTML, CSS, and JavaScript.
5. Iterate on the feel of the game: firefly character, glowing arch, reveal radius, sound, level difficulty, mouse/touch controls, and completion scoring.
6. Test the game in a real browser after changes.
7. Fix usability issues found during testing, including HUD click-through, onboarding hint clarity, mobile toast positioning, and result-screen wording.
8. Write and maintain README, SPEC, ARCHITECTURE, and RETROSPECTIVE files alongside the code.

## What Worked Well

- A static, dependency-free project kept setup and deployment simple.
- Canvas 2D was a good fit for custom lighting, reveal animation, glow, the firefly, and the arch effect.
- Seeded maze generation made the levels deterministic and easy to test.
- Short browser-based feedback loops were very effective: play a little, notice friction, adjust, test again.
- The firefly identity made the game easier to understand than an abstract player marker.
- The lantern hint worked better when it appeared only after the player seemed stuck, rather than constantly pulsing.

## What Did Not Work Well

- The first pass of some UI copy was too poetic for a game result screen. Clear labels such as "Level complete" and "Next level" worked better.
- Browser audio cannot truly autoplay, so the music has to start after a user gesture.
- It is easy for HUD overlays to accidentally pass clicks through to the canvas in a canvas-based game.
- Balancing score percentages required checking the actual shortest path length, not just guessing a par value.

## Surprises and Discoveries

- A very simple maze can feel much more polished with small details: easing, glow, title cards, a camera that follows the player, and soft completion animation.
- In a limited-vision game, difficulty is controlled more by vision radius and route length than by maze size alone.
- The best UI text for the game was not the most atmospheric text; it was the text that made the next action obvious.
- AI was especially useful for turning subjective feedback ("this feels too harsh", "make it more game-like") into concrete UI, animation, and code changes.

## Estimated AI-generated Code

Approximately 95-100 percent of the code was generated or directly edited with AI assistance. The human role was direction, review, product taste, and approval of each iteration.

## Time Spent

- Concept and scope: about 30 minutes.
- Initial implementation and documentation: about 1.5-2 hours.
- Visual/audio/control iteration and testing: about 3-4 hours.
- Final QA and deployment preparation: about 1 hour.

## What I Would Do Differently Next Time

- Decide the final UI copy style earlier: simple game labels for actions, atmospheric text only for flavor.
- Add a tiny automated smoke test for key interactions, especially HUD clicks and level completion.
- Capture a screenshot for the README after the deployed version is approved.
- Check scoring math against generated maze paths before polishing the result screen.

## Key Lessons Learned

- A small complete game is better than an ambitious unfinished one.
- AI is very effective when the feedback is specific and visual: "this control is unclear", "this hint should appear on the right", "this animation jumps".
- Static browser games are a strong fit for AI-assisted development because they are fast to run, inspect, and deploy.
- The most useful AI-native pattern here was not one big prompt, but many small review-and-refine loops.
