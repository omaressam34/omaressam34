# Profile card generator

The root `README.md` and the SVG cards are generated from `config.json`.

## Update profile details

1. Edit `config.json`.
2. Run `npm run render` from the repository root (Node.js 22 or newer).
3. Open `preview.html` locally to inspect both themes.
4. Review the generated root `README.md` and SVG cards, then commit the changes.

The generator has no third-party dependencies and does not request a GitHub token. Live contribution, language, and account statistics are intentionally omitted until a safe, read-only data source is chosen.

SVG cards contain their own small CSS animations and include a reduced-motion fallback. Each image also has alt text in the root README.
