## Bassam Al-Araby — Links

Personal link-in-bio page built with Eleventy from an HTML template, CSS, and JavaScript.

## Development

```sh
npm install     # first time only
npm run dev     # http://localhost:8080, with live reload
npm test        # build and run tests; run before committing, not while editing
npm run build   # optional one-time build to _site/
```

While `npm run dev` is running, edits to `style.css`, `index.html`, `script.js`, or `_data/site.json`
trigger a rebuild and browser reload automatically. `_site/` is generated output—do not edit it by hand.
`npm test` runs the build followed by `test/site.test.mjs`; CI also runs `npm test` before deployment.

Page content is edited through Pages CMS (`.pages.yml`), which writes `_data/site.json` and
uploads media to `assets/images/` and `assets/meta/`.

## Portfolio sync

Click **Sync portfolio** in the Pages CMS sidebar to refresh the published
portfolio data. No content change or save is needed. Save any edits you want
included first. Check the run in Actions and click the same button to retry.
Normal saves deploy without syncing. There is no scheduled refresh.

You can also run **Sync Portfolio** manually on `main` with the optional
payload left blank, or run `npm run sync` locally.

The sync reads the first published project, downloads its JPEG preview and
updates the CV URL and availability. If the snapshot is unchanged, the workflow
exits without a commit, build or deployment. Otherwise the bot commits the changed
snapshot files on `main` and explicitly dispatches `deploy.yml`.
The workflow token needs write access to contents and Actions. Pushes made with
this token do not trigger another push workflow. If dispatch fails after the
push, run **Deploy to GitHub Pages** manually to publish the saved snapshot.

## How the site is built and deployed

Nothing is published from the repository root. Every deploy regenerates `_site/` from source, and
GitHub Pages serves that folder only.

```
index.html, _data/site.json, style.css, script.js, assets/
        │  npm run build (eleventy)
        ▼
      _site/          ← generated, gitignored, disposable
        │  npm test (asserts on the generated HTML)
        ▼
  GitHub Pages → links.bassamalaraby.me
```

**1. Trigger.** A push to `main` or a manual run starts the deploy workflow in `.github/workflows/`.

**2. Build.** On Ubuntu with Node 22, CI runs `npm ci` and `npm test`. Eleventy reads `.eleventy.js`
and copies `assets/`, `style.css`, `script.js`, and `CNAME` to `_site/` verbatim, then renders
`index.html` with `_data/site.json` as `site`.

**3. Verify.** `test/site.test.mjs` reads `_site/` and checks the generated page: metadata, required
content fields, and that every local `href`/`src` resolves to a real file. Any miss fails the job,
so a typo in an asset path blocks the deploy.

**4. Publish.** The `_site/` folder is uploaded as a Pages artifact and deployed. `CNAME` maps the
site to `links.bassamalaraby.me`.

## Project Structure

```
Bio Page
├── _data/
│   ├── glyphs.json        # BA and BASSAM geometry
│   └── site.json          # page content (Pages CMS writes this)
│
├── _includes/             # SVG templates
├── assets/
│   ├── fonts/
│   ├── images/
│   │   └── featured.jpg
│   │
│   └── meta/
│       ├── links.jpg
│       └── favicons/
│
├── test/
│   └── site.test.mjs
│
├── index.html             # page template
├── style.css
├── script.js
├── .eleventy.js
├── .pages.yml
├── CNAME
├── package.json
└── README.md
```

## Live

[links.bassamalaraby.me](https://links.bassamalaraby.me)
