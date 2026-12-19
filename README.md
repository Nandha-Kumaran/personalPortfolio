# Nandha Kumar · Portfolio

Personal portfolio of **Nandha Kumar**, Senior Software Engineer in automation and AI-driven quality engineering, aimed at hiring teams.

It's a static site (plain HTML, CSS and JavaScript) with no build step, tested with Playwright on every push and hosted on Cloudflare Pages at https://nandhakumar.pages.dev, which deploys from `main`.

## How the content works

Every fact on the page comes from one file: [`data/profile.js`](data/profile.js), the **master profile**.

- Every fact comes from the resume. The page shows the short versions (`brief`, `summary`); the full resume detail is kept alongside for a future career assistant.
- Links: a URL shows the button, `""` hides it until it's filled in, `null` hides it for good.
- Experience is counted automatically from `person.career.start` (`"YYYY-MM"`), so the years and months on the page stay current without edits. It's set to `"2023-01"` (Wipro, January 2023). Without JavaScript, or if the value can't be read, the page shows "Since January 2023".
- `achievements` are the resume's results, worded as outcomes. The first one is featured with a before → after figure; the page works out the percentage from the two numbers.
- `awards` and `certifications` start empty and stay hidden. Add entries as `{ title, by, year }` and they appear under the achievements.
- A test fails if any word on a private list appears on the page, in a link or in `llms.txt`. The list is stored as SHA-256 hashes in `tests/portfolio.spec.js`, so it stays private.
- To update the site, edit `data/profile.js` and push. Nothing else needs to change.

> Rule for any AI tooling added later (for example a private career assistant): it may change how this profile is **presented** for a given job, never **what happened**. Facts are edited by hand, in this file.

## Before going public

1. Fill in `links.email` and `links.resume` in `data/profile.js`.
2. Put your CV at `assets/Nandha-Kumar-CV.pdf` and set `links.resume` to that path. Cloudflare publishes everything in the repository, so the file goes live with the next push to `main`.
3. Update `llms.txt` with the same facts.
4. Run the release gate, which fails until the email, CV and start month are in place:

   ```bash
   RELEASE=1 npx playwright test
   ```

## Run it locally

```bash
npm install
npm start            # http://localhost:4173
npx playwright test  # desktop + Pixel 7
```

## Deploy

The site is a Cloudflare Pages project connected to this repository, with these build settings (**Settings → Build → Build configuration**):

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | leave empty |
| Build output directory | `/` |
| Root directory | leave empty |

- Every push to `main` goes live at https://nandhakumar.pages.dev.
- Every other branch gets its own preview at `https://<branch>.nandhakumar.pages.dev`, lowercased with `/` and other symbols turned into `-` (for example `claude-portfolio-v1.nandhakumar.pages.dev`).
- The workflow in `.github/workflows/tests.yml` runs the Playwright tests on pushes to `main` and on pull requests. It doesn't deploy anything.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Page structure and meta tags |
| `data/profile.js` | Master profile: the only place facts live |
| `assets/css/styles.css` | Design: an Apple-Store-style light page in the colours of the NK logo, crimson for buttons and highlights and charcoal for text and the contact block. Set `data-palette="dark"` on `<html>` in `index.html` for the charcoal version. |
| `assets/js/main.js` | Renders the master profile, counts experience, and runs the motion: headline words rising, achievement cards sliding in, the tools band moving as you scroll, the rolling 15 → 8 counter and the nav's progress line. Everything is static for visitors who turn on reduced motion. |
| `assets/img/` | The glossy 3D NK logo: the letters faded in behind the name at the top, and a charcoal tile in the contact block |
| `favicon.svg` | The flat NK logo on a charcoal tile |
| `llms.txt` | Plain facts for AI assistants and AI search tools |
| `tests/` | Playwright tests and a tiny static server |

Author: Nandha Kumar.
