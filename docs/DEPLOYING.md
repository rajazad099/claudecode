# Deploying the Fitting Room — read this first

**As of 30 Nov 2026 the quiz theme is LIVE.**
`Fitting Room LIVE candidate (Claude)` — theme id **160837566604** — is the
published theme. This changes how the quiz must be deployed, and there is one
trap to avoid.

## The API route no longer works

`themeFilesUpsert` is refused against the live theme:

> This mutation targets the live (published) theme. Theme file writes against
> the live storefront are blocked.

Every deploy before this one went through `themeFilesUpsert` with a
`raw.githubusercontent.com` URL body. That path is closed now.

## The only remaining route is theme_bash + theme_commit

And `theme_bash` works on a **workspace snapshot taken at first touch in a
session** — it is not a live view of the theme. On 29 Nov its snapshot of the
live theme held:

| file | in the workspace | actually live |
| --- | --- | --- |
| `sections/shades-quiz.liquid` | 32,143 B `f440af53…` | 37,405 B `b93299c5…` |
| `templates/page.fitting-room.json` | 1,897 B `3de4b350…` | 1,897 B `cb695ad3…` |
| `templates/page.json` | quiz on the default page template | `main-page` only |

All three were listed as *pending edits*. **Running `theme_commit` in that
state would have pushed five-kilobytes-stale Liquid to the live storefront,
and put the quiz on top of every ordinary page on the site** — About Us, FAQ,
all of them — because that snapshot came from the old preview theme's
`page.json`.

## So, before any future edit to the live theme

1. Read the live file first, through the Admin API:
   `theme(id:"gid://shopify/OnlineStoreTheme/160837566604"){ files(filenames:[…]){ nodes { filename size checksumMd5 body { ... on OnlineStoreThemeFileBodyText { content } } } } }`
2. Compare `size` and `checksumMd5` against what `theme_bash` shows. If they
   differ, the workspace is stale — write the live content into the workspace
   before changing anything.
3. Only then edit, and only then `theme_commit`.
4. Verify afterwards with `size` + `checksumMd5` + `updatedAt` from the API.
   `themeFilesUpsert` returns an empty `upsertedThemeFiles` array even on
   success, so its return value proves nothing; the checksum is the proof.

**Never `theme_commit` a file you have not just verified against the API.**

## Rolling back

`PDP v2 + LensAdvizor button (Claude)` — theme id **159686983820** — is the
previous live theme, untouched throughout this work. Publishing it reverts the
storefront to its 14 Nov state and removes the quiz.

## The repo is the source of truth

`assets/shades-quiz.js`, `assets/shades-quiz.css` and
`sections/shades-quiz.liquid` on branch `claude/shopify-product-quiz-l11cdp`
are what is live. Checksums as deployed:

```
assets/shades-quiz.js         86689  743d1e8fdf02333f979f747c9cbe42ec
assets/shades-quiz.css        32048  ce98944fb2b574a2b6824e5a9a0c7827
sections/shades-quiz.liquid   37405  b93299c5cdd59fecfcf1e185e1269047
templates/page.fitting-room.json 1897 cb695ad39a134318dab80a88754272bb
```

The template JSON lives only on the theme; it carries the hero, the twelve
persona images, and `collect_phone: false`.
