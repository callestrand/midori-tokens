# Studio Midori brand tokens

The design system of every public Studio Midori surface (website, fabric book, and Vandelay's emails, newsletters,
client portal and PDFs). It began in Claude Design, which mirrors this repo.

| File | What | Edit? |
|---|---|---|
| `tokens.json`, `bundle.css`, `handoff.json`, `fonts/` | The values and component classes | Yes (below) |
| `brand-book.md` | The brand book, in Swedish | Yes |
| `footer/` | The one footer of the website, the fabric book and the client portal: `Footer.jsx` (React, from the consumer), `footer.css`, `studio.js` (the studio's address and number as Vandelay hands them out, copyright, standard words), `newsletter.js` (the rules of the signup form, which the website draws in its own section; not in the footer since 2026-12-28), `links.js` | Yes |
| `parts/` | What every public surface is built of: `parts.css` (`.sm-cta`, `.sm-line` and the form around it, `.sm-typed`, `.sm-title`, the standard section `.sm-std`, the menu's `.sm-bar`, `.sm-menulink`, `.sm-menubutton`, `.sm-panel`) and `title.js` (the spaced-out title). Import it after `bundle.css`, before `footer.css` | Yes |
| `shared/` | Rules the website and Vandelay both follow, plain JavaScript without imports: `listRows.js` (filtering and sorting the materials) and `personName.js` (what a name may be) | Yes |
| `measure.js` | The rules a machine can check (overflow, colours, typeface, faded text, round corners, yellow, photos, 44px to tap), run in a real page: the website's `npm run design` and Vandelay's `e2e/portal-design.spec.js` | Yes |
| `base.css` | Page defaults (body, links, selection, focus) | Yes |
| `scripts/build.mjs` | Generates `tokens.css` and `index.js`; also holds what the design keeps only in prose (motion, which styles are capitals, the fluid `display` size, the mail font link) | Yes |
| `tokens.css`, `index.js` | Generated. Committed, so a submodule consumer needs no build step | No: run the script |

## Using it

- **Web page:** import `tokens.css`, `bundle.css` and `base.css` once (inside the surface that uses the system), then use the `sm-*`
  classes and the role variables (`var(--bg)`, `var(--text)`, `var(--accent)`, …), never raw hex.
  Variable names are unprefixed and generic (`--bg`, `--gutter`), so never load this next to another system's CSS on one page.
- **JavaScript:** `import { COLOR, C, SPACE, LAYOUT, STATUS, ty, emailTy, FONT, EMAIL_FONTS_HREF } from "…/index.js"`.
  The file has no imports, so a Vercel function can load it by relative path. Every colour is a resolved hex.
- **Mail:** hex only, `FONT.email` (single quotes, falls back to Courier in Gmail and Outlook), 600px (`EMAIL.width`),
  `emailTy("label")` for inline styles, `EMAIL_FONTS_HREF` in the `<head>`. Wordmark and big numbers as images.

## The logo

`logo/` holds the logotype in six colours (`svg/` and `png/`, 421 × 100 and 4210 × 1000), with `overview.png` and the designer's note (`README-sv.txt`).
The **sun-yellow one (`sun-300`) is primary**. It is a panel with the name set in ink, so it works on any ground and in a mail's dark mode.
`LOGO` in `index.js` names the files. Use the svg on the web and the png where svg cannot be drawn (mail, pdf: resize a copy, don't
ship 4210 px). The files are copied into the repos that serve them (the website's `public/images`, Vandelay's `public/`): this folder
is the master. Since 2026-12-09 the panel has 80.4 of empty space either side of the name (it was 64.3, the panel
388.8 wide); the svg moves the name with one `translate`, its outlines are the designer's. The square mark (`FAVICON`, `logo/favicon/`: svg, ico, png sizes, apple-touch and app icons) is the same sun-yellow panel with SM in ink.

## Changing the system, and keeping Claude Design in step

**This repo is the master** (the code reads it). The design system in Claude (https://claude.ai/artifact/V5RNjSMj7rkvcCh9jaGqju)
is kept the same as this repo. Nothing does that by itself: it is part of every change.

1. Edit `tokens.json`, `bundle.css`, `brand-book.md` or `scripts/build.mjs`.
2. `node scripts/build.mjs`, then `node --test`. The tests fail if generated files are stale, if `bundle.css` uses a variable
   `tokens.css` lacks, or if it contains a raw hex.
3. Bump the submodule in the website and in Vandelay.
4. Publish to Claude Design: `tokens.json` → `project/tokens.json`, `bundle.css` → `project/components/bundle.css`,
   `brand-book.md` → `project/README.md`, and the component previews the change touches (`project/components/<name>/`).
   Read the artifact first: **if something was changed there since the last sync, bring it into this repo before publishing**,
   so neither side overwrites the other.

Last synced: 2026-12-29, Claude Design version 1798535866-cfd0.

## Palette v3 (2026-12-10): moving a consumer

The palette went from seven families with three steps (300/500/700) to four families with eight (200–900), all on one
lightness ladder: the same step has the same lightness in every family. **200–600 carry `ink-900` text, 700–900 carry
`linen-100`.** Saffron became `sun` (solgul, brighter), citrus was never shipped, and rose and teak are gone (logos too).

The roles (`accent`, `link`, `focus`, `danger`, `status-*`) moved with it, so code that reads only roles needs nothing.
Code that names a palette token must be checked, because **some old names now hold a different colour**:

| Old token | Old value | Use now | New value | Note |
|---|---|---|---|---|
| `saffron-300` | #f0c46e | `sun-200` | #fbe3a3 | alias removed |
| `saffron-500` | #e0a030 | `sun-300` (`accent`) | #ffcb40 | alias removed; the brand colour |
| `saffron-700` | #a8711a | `sun-700` | #875806 | alias removed; yellow text and icons on linen |
| `carriage-300` | #b7d6e2 | `carriage-300` | #b6d8ee | same name |
| `carriage-500` | #7fb0c6 | `carriage-500` | #7db2d5 | same name |
| `carriage-700` | #3f7690 | `carriage-700` | #3d6986 | same name; now takes `linen-100` text |
| `peacock-300` | #6fa3a0 | `peacock-600` | #4e9d9b | **`peacock-300` is now a pale tint** |
| `peacock-500` | #2c6e6c | `peacock-700` (`link`) | #2c6e6c | **`peacock-500` is now a light mint** |
| `peacock-700` | #17484a | `peacock-800` | #135251 | **`peacock-700` is now the link green** |
| `terracotta-300` | #e29a7e | `terracotta-600` (fields) | #ce7053 | or `terracotta-500` #f08d6a for a lighter field |
| `terracotta-500` | #c0603f | `terracotta-600` | #ce7053 | **`terracotta-500` is now coral** |
| `terracotta-700` | #8a3b25 | `terracotta-700` (`danger`) | #9a472f | same name |
| `rose-*`, `teak-*` | | removed | | pick from the four families |

`.sm-section--rose` and `.sm-section--teak` are gone; `.sm-section--terracotta` is now `terracotta-600` (ink text),
`.sm-section--peacock` `peacock-700` and `.sm-section--peacock-deep` `peacock-800`. `TEXT_ON` lists every token by name
(the `all-300` key is gone). `--accent` is never a text, line or icon colour on linen (1.3:1): use `sun-700`.
Logo variants: `primary` (sun), `carriage`, `peacock`, `terracotta` (now `terracotta-700`), `linen`, `ink`.

A ninth step, `1000`, was added to the four families on 2026-12-28 (OKLCH lightness .25, the same as `ink-900`; `linen-100` text).
No role uses it, so no consumer changes.

## History

`main` held the original (v1) tokens until the new system replaced them; they are frozen at tag `v1-final`
and live as plain files in the website (`src/legacy/tokens`) and Vandelay (`src/tokens`).
