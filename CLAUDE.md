# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"이미아는알파벳" (이알파) — a flashcard web app that teaches kids the alphabet using
familiar Korean brand/logo images (KFC, LG, BTS, etc.) that contain hidden English letters.
Built by/for 산곡남초 6th graders and their teacher as a class project. Korean is the
language of all UI copy and code comments.

## Commands

- `npm run dev` — start Vite dev server (port 5173)
- `npm run build` — production build
- `npm run preview` — preview the production build

There is no lint script and no test suite in this repo — don't invent commands for either.

## Architecture

**Routing** (`src/App.jsx`): three routes, no nesting —
- `/` — `StudentPage`, the kid-facing flashcard viewer
- `/admin` — `AdminPage`, teacher tools (password-gated, print sheets, photo upload)
- `/tool` — `HighlightTool`, a dev-only utility (see below)

**Card data model.** A card is `{ id, name, img, letters, highlight?, aspect? }`.
`letters` is the array of alphabet letters printed on the card back (e.g. `KFC` → `['K','F','C']`).
`highlight` + `aspect` are optional: when a logo image has extra clutter besides the target
letters, `highlight` (top/left/width/height, all in `%`) draws an amber box over the target
letters, and `aspect` pins the image's rendered aspect ratio so the `%` coordinates line up
correctly on screen. Built-in cards live in `src/data/cards.js`.

**Two card sources are merged at runtime** via `useCards()` (`src/hooks/useCards.js`):
built-in cards from `src/data/cards.js`, plus teacher-added cards fetched from Supabase
(`src/lib/cardsApi.js` → `fetchRemoteCards`). Remote cards are tagged `remote: true` and
carry `dbId`/`imgPath` for delete operations. Supabase is optional: `src/lib/supabase.js`
creates a client only if `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are set, otherwise
`supabase` is `null` and the app runs fine with only built-in cards (`AdminUpload` shows a
"not connected" notice instead of the upload form).

**Supabase image upload uses raw `fetch` to the Storage REST API, not `supabase-js`**
(`src/lib/cardsApi.js` → `addRemoteCard`). This is deliberate: supabase-js's multipart
upload path triggers a `Headers: non ISO-8859-1 code point` error on some devices. Keep
this REST-call approach when touching upload logic rather than switching back to the SDK
method.

**Student flow** (`StudentPage.jsx`): cards are shuffled once via `shuffleSpread`
(`src/utils/shuffle.js`), which does a Fisher-Yates shuffle then swaps adjacent cards that
share a first letter apart (so e.g. `KFC` and `KBO` don't land next to each other). The
deck re-shuffles whenever the merged card count changes (i.e. once remote cards finish
loading). "Seen" card IDs persist in `localStorage` via `useLocalStorage`. Flipping a card
(`Card.jsx`) reveals `CardBack.jsx`, which shows the word in both a serif/print font
(Andika) and a handwriting font (Comic Neue), uppercase and lowercase, plus a speak button
using the Web Speech API (`src/utils/speak.js`).

**Admin/print flow** (`AdminPage.jsx` + `PrintSheets.jsx`): gated behind a password stored
in `VITE_ADMIN_PASSWORD` (default `'teacher'`), unlocked state cached in `sessionStorage`.
`PrintSheets` generates double-sided print sheets: front pages show images, back pages show
letters, laid out 2/4/8-per-A4-page. Back-page columns are mirrored per row
(`mirrorColumns`) so that after duplex printing (long-edge flip), each card's back lines up
with its front. The 4-per-page layout switches the page to A4 landscape (`@page landscape`
in `src/index.css`) since that ratio fits the card shape better; 2 and 8-per-page stay
portrait. Print-only CSS lives in `src/index.css` under `@media print` / `.print-*` classes
— screen view renders the same markup zoomed to 50% as a preview.

**`/tool` (`HighlightTool.jsx`)** is a manual calibration utility, not part of the student
app: pick a built-in card, drag a box over its image, and it prints a `highlight: {...}`
snippet (rounded to 1 decimal `%`) to copy directly into `src/data/cards.js`. Use it instead
of hand-computing coordinates whenever a new card needs a highlight box.

**Styling**: Tailwind v4 via the `@tailwindcss/vite` plugin (no `tailwind.config.js` —
config lives in `src/index.css` using `@import`/`@custom-variant`). Dark mode is
class-based and forced on (`<html class="dark">` in `index.html`). Print layout CSS is
hand-written (not Tailwind) in the same file, described above.

**Deployment**: Vercel, with `vercel.json` rewriting all paths to `/index.html` (SPA
routing fallback for `react-router-dom`).
