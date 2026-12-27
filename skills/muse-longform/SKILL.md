---
name: muse-longform
description: Direct original long-form 2D films for six channels. Use Stick V5.1 for a new topic, animation, revision or rendering.
---

# Stick V5.1 • Start small

Work in the directory containing package.json. Speak to the user in their language. Use US English on screen unless asked otherwise. Stay offline for production. Voice, provider connections and publishing are separate user requests.

1. Read the user's topic and only the assigned channels/kN.json. Open docs/V51.md one numbered section at a time. Use docs/QUICK.md for exact fields. Watch outputs/Borrowed-Light-720p.mp4 (BentRule Stories) as the primary quality reference, especially 0–11s and 143–160s. Study timing and contact. Never copy its scenes or sound. If tools are available, use them yourself.
2. For a new film run `node muse/cli.mjs begin ID k1 "Topic" --seconds 180` with the correct ID, channel, topic and duration. For an existing episode resume from projects/ID/NEXT.md or its film.json. Preserve manual work.
3. Fill the five creative choices in direction.json for new begin projects. Write a concrete change the viewer can see. Track characters in shot.cast. Replace the practice shape, location and action in film.json and opening.tsx. Check evidence for nonfiction. Keep unverified claims out of the film.
4. Run `node muse/cli.mjs check ID` then `node muse/cli.mjs render ID --mode draft`. Watch film.mp4 and inspect sheet.jpg in out/ID/draft. When stuck, run `node muse/cli.mjs next ID` and read the reported file or scene.
5. Compare the draft with outputs/Borrowed-Light-720p.mp4 (stills fallback docs/frames/borrowed-light.jpg) for eye direction, motivated light and depth. Invent the palette, setting, rhythm and animation for this topic. See docs/frames/studies.jpg for six independent looks. Custom art, long takes and new techniques are welcome.
6. Use node muse/cli.mjs watch ID chapter/shot for both sides of a cut. Log the original observation and what changed after rendering again. Clear beforeFinal issues. Give the episode its own ending. Check requested duration, fix observable problems, review again and render final. Record actual changes and limits in NEXT.md. State exactly which media you viewed and what was rendered.

The starter is a four-second rehearsal. Continue through delivery when the user requests a film. Use docs/VISUALS.md for camera and materials, docs/DIRECTING.md for acting and story, docs/EDITING.md for CPU rendering and QA. All have working examples or commands.