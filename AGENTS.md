# Notes for agents

Read this before you change the site. Do the checks at the end before each commit.

## What the site is

A personal site: Next.js 16, static export, deployed by GitHub Actions from `master`.
Pages: Home (`app/page.js`), Work, Projects, Writing, and one page per post.
Content is in files, not in code:

- Posts: `content/writing/<slug>.md`. Start from `content/writing/_template.md`.
- Projects: `content/projects/<name>.md`. Start from `content/projects/_template.md`.
- Papers: `content/papers.js`.
- Media: `public/media`. A clip needs `name.mp4` and `name.webp` (its poster).
- Resume: `public/sheik-dawood-resume.pdf`, linked on Home. It is a copy without the phone number. Keep the number out of new versions.
- Search engines: each page has its own `description`. `content/person.js` has the facts about the author. Change them when
  Home or Work changes. A new page goes in `app/sitemap.js`.
- Visits are counted by GoatCounter (`components/Visits.js`), without cookies, and only on the built site.
- Files that start with `_` are never published. `drafts/` is private and git-ignored.
- Writing is hidden for now: there are no posts, the menu has no Writing tab, and `/writing/` is a 404.
  The code is all still there. To bring it back, add a post and add `['/writing', 'Writing']` to
  `pages` in `components/Nav.js`. The old CoCoa post is in git history (`content/writing/cocoa.md`).

## Cohesion

- Use only the colors in `:root` in `app/globals.css`. Do not add a color for one element.
  Paintings use the same palette: indigo ink, sky, rose, gold, and pond blue `#7fa3d6`.
- Two fonts. Merriweather (serif) is for the name, headings and post titles.
  IBM Plex Sans is for body text, the menu and dates.
- Secondary text (dates, years, captions, the back arrow) uses `var(--wash)`.
- Links are cobalt with a sky underline that turns rose on hover. The current page has a rose underline.
- Each page has one painting at the top, and each has its own composition. Work: the red koi comes down
  a stream from the corner, at the right. Projects: the blue koi, as long as the red one, swims in from the left edge
  along a low stream that crosses the page and thins out to the right. A leaf is cut by the edge, and a red dragonfly
  flies over the open water ahead, clear of the leaf and the koi.
  Writing: a gold koi that rises. A post: its `art:` painting or the gold koi.
  Work has one more, across the page before the papers. Do not add more decoration.
- The water scenes come from `art/stream.mjs` and `components/Scene.js`. Phones have their own crop (`-s`).
  Paint them at 2 pixels per CSS pixel on a 1920 px window, or 3 on a phone. Do not enlarge a painting.
- No eyebrow labels, no all-caps, no numbered markers.
- Pictures lie on the paper, with their words below: no borders, no boxes, no shadows.
  On Work, the few links of a job are in its words. Its papers and patents are in the lists at the end of the page.
  On Work, the pictures of a job go in a `Strip`, which scrolls sideways when they do not fit. Three fill the column.
  Every picture there has the same 16:9 box (`--item`). The CoCoa row has the same height.
  Each caption stays on one line, also on a 360 px phone: about 40 characters at most.
  The CoCoa diagram, plots and table are in `components/Cocoa.js`, with real text for the labels.

## Sizing

- Text runs at most 44rem wide (about 70 characters). Posts use 42rem, with figures up to 58rem.
- Headings: h1, the opening line on Work and Projects (`.lead h1`, 1.6 to 2.25rem) and the section headings
  (`.page > section > h2`, 1.5 to 1.875rem) use `clamp()`. On Work the opening line is a long sentence,
  so it is smaller (1.35 to 1.75rem) and the job headings are the loud part (1.75 to 2.375rem, regular weight). Except on Work, the opening line is larger than the section headings.
  Post h2 is 1.5rem and post h3 is 1.25rem. Do not add other sizes.
- Images in a post come from Markdown. The build adds the width, height, lazy loading and a caption.
  Do not put raw `<img>` tags in posts.
- Tall figures are capped at `min(85svh, 44rem)`.
- Tap targets in the header are at least 24px tall.

## Layout

- The header is the same on every page. The menu sits at the same height everywhere, and the name and
  menu are centered on each other (`align-items: center`), which looks level with the larger serif name. Home hides the name with `visibility: hidden`, so it keeps its room.
- Side margins come from `--edge`. Pages are `min(64rem, 100% - 2 * --edge)` wide.
- Space below the header: pages use the `.page` top padding. Posts use less (`.page.post`), and
  Writing uses more (`.page.writing`). Change these in one place, not per element.
- Sections (years on Projects and Writing; jobs, Papers and Patents on Work) are divided by size and space only:
  an ink heading, 4.5 to 6rem above it, and at most 1.2rem below it. Do not add lines, washes or marks.
  One rule, `.page > section ~ section`, sets the space above. The years on Projects sit closer (`.made ~ .made`, 3 to 3.75rem).
- Projects reads straight down: the stream, the opening line, then the years, all on the left edge of the column.
  Keep the stream low, so that the first pictures show on a 1500 by 750 px window.
- Posts use the grid in `.post` (text and wide tracks) and one rhythm, `--flow`. Do not use negative
  margins to break out of the column.
- Paintings sit in the flow or in the page margin. They must never cover text at any width.
- Check 360px, 390px, 800px, 1100px and 1440px. Nothing may scroll sideways.
- Respect `prefers-reduced-motion`. The pond and clips stay still when it is set.

## Words

- Do not invent facts. Use the author's resume, slides and code. If a fact is missing, ask.
- Posts are in the author's voice. Edit for clarity, and do not rewrite their meaning.
- No phone number, no private notes, nothing from `drafts/`.

## Before each commit

1. `npm run build` passes.
2. Start the dev server, then run `npm run check` (set `BASE` if the server is not on port 3000).
   It checks every page at five widths: overflow, menu height, math errors, text width, broken or
   unsized images, missing alt text, small header links, console errors, and the pond (including
   after a WebGL context loss). It must print no problems.
3. Look at the screenshots in `.check/`, at the widest and the narrowest width.
   Compare the pages you changed with the others:
   - Does the change use the same fonts, colors and spacing as the pages around it?
   - Do the header, the page top and the painting sit where they do on the other pages?
   - Does anything look crowded, cut off or out of line?
4. If you changed a post or project, read the page once from top to bottom.
5. Commit to a branch. Do not push to `master` without the owner's approval.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
