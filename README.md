# DressApp

DressApp is a personal hobby project: a paper doll styling studio built with Next.js.

Repository: https://github.com/marksalvana/DressApp

- `/` landing page
- `/studio` the dress up studio

## Run it

    npm install
    npm run dev

Open http://localhost:3000.

## Deploy

Push the folder to GitHub and import it at vercel.com/new. No settings or environment variables are needed.
Any host that runs Next.js works too: `npm run build`, then `npm start`.

## Change things

| What | Where |
| --- | --- |
| App name and description | `lib/site.ts` |
| Landing page text and layout | `app/page.tsx`, `components/Hero.tsx`, `app/landing.css` |
| Clothes, colours, hair, backgrounds | `lib/wardrobe.ts` |
| Ready-made looks and shuffle palettes | `lib/outfit.ts` |

To add a garment, add an entry to `WARDROBE`. Shapes are drawn on a 400 x 800 sheet: write the left half
with `sym()` (one piece) or `pair()` (shoes, open jackets) and the right half is mirrored for you.
Keep existing ids as they are, because shared links and saved looks refer to them.

## License

MIT, see [LICENSE](LICENSE). © 2026 Mark Salvana.

All clothes, hair and backgrounds are original SVG drawings made in code for this project.
Third-party packages are installed from npm under their own licenses and are not copied into this repo.
The Gabarito font (SIL Open Font License) is fetched from Google Fonts by Next.js when the app is built.
