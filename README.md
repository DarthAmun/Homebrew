# Homebrew

DarthAmun's tabletop homebrew as an offline-first website: https://darthamun.github.io/Homebrew/

- `library/` holds the published content. `catalog.json` lists every homebrew; each has its own folder with the text (`doc.md`), art and downloads.
- `tools/publish.py` adds or updates a homebrew. Don't edit `library/` or the build lines in `sw.js` by hand.
- `index.html`, `assets/` and `sw.js` are the site. There is no build step; `.github/workflows/pages.yml` deploys every push to `main` to GitHub Pages.

After changing anything in `index.html` or `assets/`, run `python3 tools/publish.py --rebuild` so installed copies pick up the change.
