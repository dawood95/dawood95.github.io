# dawood95.github.io

Next.js, exported as static files. GitHub Actions deploys `master`.

## Add a post

1. Add a file to `content/writing`. The file name becomes the URL: `my-post.md` becomes `/writing/my-post/`.
2. Start the file with a title and a date:

   ```markdown
   ---
   title: My post
   date: 2027-01-15
   summary: One line for the list. Optional.
   draft: true
   ---

   Text in Markdown. Math works: $K u = f$.
   ```

3. Run `npm run dev` to read it. Drafts show only there.
4. Remove `draft: true` and push to `master`.

Put images in `public/media` and link them as `/media/name.webp`.
For a display equation, put each `$$` on its own line.

## Other content

- `app/page.js`: the home page
- `app/work/page.js`: the work entries
- `content/papers.js`: papers and patents
- `content/projects/<name>.md`: one file per project. Copy `_template.md`. The page groups them by year, newest first.

## The pond

- `art/`: the code that paints the koi, the lotus, the water and the stream. Serve the root of the repo and open `/art/` to see them.
- `public/media`: the finished paintings
- `lib/pond.mjs`: how the koi swim, and how the flat paintings bend with them (WebGL)
- `components/Scene.js`: the paintings on Work and Projects, in three files each: full, `-m` (smaller) and `-s` (phones)
- `components/Pond.js`: motion and touch on the home page
