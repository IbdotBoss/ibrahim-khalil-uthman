# ibrahim-khalil-uthman

My personal site. It is my desk: things lying around, and one window open.

**Live:** https://www.ibrahimuthman.me · **Stack:** Next.js 16, static export, plain CSS

## Why it looks like that

The blue and yellow come from the Mr. Faaja banner. The colours on the work page come from the
stickers. The U in my name is the only green in the design. The blog link is the word as I drew it by hand.

Big type is Dela Gothic One, everything else is Schibsted Grotesk. Both are free under the Open Font Licence.

The home page shows a Blog section only when there is a post to show.

## Writing a post

1. Copy `content/writing/_template.md` to `content/drafts/my-post.md`. The file name becomes the address.
2. Fill in the settings at the top and write below them. `npm run dev` shows drafts. Git ignores them, because this repository is public.
3. To publish, move the file to `content/writing/`, run `npm run check`, then commit and push.

Set `home: no` to keep a post off the homepage. It still appears on `/blog`.

## Running it

```bash
npm install
npm run dev     # http://localhost:3210
npm run build   # static export to out/
```

`npm run build` refuses to run while the dev server is up. Building rewrites
`.next`, which is what `next dev` serves from, so doing both at once takes the
dev server down with an unexplained Internal Server Error. See
`scripts/guard-build.js`.

## Layout

```
app/
  page.tsx          the home page
  work/             projects, jobs and certificates
  blog/             the list and the posts
  cv/               the CV, rendered from the same records as the site
  globals.css       every colour, and the styles for the desk, home and work
components/
  Desk.tsx          the bar, the icons, the window and the stickers around every page
  Stickers.tsx      the pile of stickers, in the order they land
  useDraggable.ts   pointer drag plus arrow-key nudging
data/
  records.ts        single source for both the site and the CV
lib/
  images.ts         reads the sticker and screenshot folders at build time
scripts/
  look.mjs          opens the built site at phone and laptop size and fails on anything broken
  guard-build.js    stops a build clobbering the dev server
```

### Adding a sticker

Drop an image into `public/stickers`. It appears with no code change. Transparency
is read from the PNG header at build time, so a cut-out image gets a white outline
traced round its alpha and a photo with a solid background gets a photo frame.
The page finds room for it. Give it a size and a tilt in `KNOWN` in `Stickers.tsx` if you want a say.

Full-size sources are kept in `assets/sticker-originals/`, outside `public/` so
they are backed up by the repo without being served. The copies in
`public/stickers` are downscaled to display size, about 1.4MB for the set.

### Adding a record

Everything on the site and the CV comes from `data/records.ts`. A project's `shot` names its picture in
`public/shots`. `onCv: true` puts it on the CV too.
