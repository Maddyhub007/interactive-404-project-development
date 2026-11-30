# haX.baby — Dead Air Archive

An experimental 404 experience from a fictional abandoned transmission station. The requested address is genuinely missing; the page becomes a signal worth investigating.

## The creative direction

- **Haunted:** strongest atmosphere and story, but can become passive without an interaction system.
- **Cute:** approachable and playful, but less aligned with the unease of discovering a hidden destination.
- **Old computer:** offers tactile exploration, keyboard affordances, and a natural puzzle language, though a generic terminal alone can feel familiar.

**Selected: Dead Air Archive**, combining the old-computer interface with haunted-radio fiction. The world is the station; the terminal is how visitors investigate it.

## Experience

- Real Next.js `not-found.tsx` route for missing URLs, with visible 404 status, requested path, Home and safe Back actions.
- Three clickable signal artifacts reveal story fragments.
- A draggable and keyboard-accessible vintage dial tunes 88.1–108.0 MHz; 104.7 MHz unlocks the animated final transmission.
- A field terminal accepts `help`, `scan`, `listen`, `tune`, and `decode` commands.
- Solve the operator cipher by entering “send reply” (also accepts “send a reply” and the full warning) to unlock the archive message.
- A hidden REC indicator opens a sealed archive file and awards the Signal Keeper achievement.
- Missing paths get relevant links to real `/archive`, `/signal`, and `/` routes; `/archive` displays all three recovered fragments, and `/signal` reveals the complete 104.7 MHz message with a direct jump to its related fragment.
- Keyboard controls include `←`/`→`, `Home`/`End`, `R`, `?`, and `Escape`. The sound control plays a repeating, synthesized haunted-piano phrase; browsers require a visitor interaction before audio can play.
- Responsive CSS-generated station illustration, CRT scanlines, subtle static interference, and reduced-motion support; no external image assets or added animation dependencies.

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS v4, and Lucide React. The not-found page is implemented with the App Router's `app/not-found.tsx`; do not replace it with a redirect or SPA fallback. Arbitrary missing paths should be served with the framework's 404 response.

## Local development

Use the repository's package manager and scripts:

- `pnpm install`
- `pnpm dev`

Visit `/` for the archive's Home destination. Visit a nonexistent path such as `/random-missing-page` to see the 404 experience.

## AI tools and asset attribution

- AI assistance: v0 (Vercel) for creative direction, implementation, and quality improvements, including this README.
- Runtime AI: none. The haunted-piano audio is synthesized locally with the Web Audio API; no AI or external audio service is called by the app.
- Visual artwork: CSS-generated illustration and effects authored for this project; no third-party image assets or stock media.
- Icons: Lucide React, open-source icon library (ISC license).
- Fonts: system sans-serif and Georgia serif stacks; no remote font assets.
