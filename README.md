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
- A field terminal accepts `help`, `scan`, `listen`, and `decode` commands.
- Solve the operator cipher with “don't reply” (also accepts “do not reply”) to unlock the archive message.
- Tune the receiver, inspect keyboard shortcuts (`?`, `R`, `Escape`), and use keyboard-accessible controls.
- The Home route is a working escape destination; sound is not used and is marked off.
- Responsive CSS-generated station illustration and reduced-motion support; no external image assets or added animation dependencies.

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS v4, and Lucide React. The not-found page is implemented with the App Router's `app/not-found.tsx`; do not replace it with a redirect or SPA fallback. Arbitrary missing paths should be served with the framework's 404 response.

## Local development

Use the repository's package manager and scripts:

- `pnpm install`
- `pnpm dev`

Visit `/` for the archive's Home destination. Visit a nonexistent path such as `/random-missing-page` to see the 404 experience.

## AI tools and asset attribution

- AI assistance: v0 (Vercel) for creative direction, implementation, and quality improvements.
- Visual artwork: CSS-generated illustration and effects authored for this project; no third-party image assets or stock media.
- Icons: Lucide React, open-source icon library (ISC license).
- Fonts: system sans-serif and Georgia serif stacks; no remote font assets.
