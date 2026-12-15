# Profile card generator

The root `README.md` and the dark SVG cards are generated from `config.json` and the 40x40 `avatar-grid.json`.

## Update profile details

1. Edit `config.json` for the profile text and selected projects.
2. If replacing the avatar, put the new image at `avatar.jpg` and run `npm run avatar` to make a new 40x40 square grid.
3. Run `npm run render` from the repository root (Node.js 22 or newer).
4. Open `preview.html` locally to inspect the black cards.
5. Review the generated root `README.md` and SVG cards, then commit the changes.

The generator has no third-party dependencies and does not request a GitHub token. Live contribution, language, and account statistics are intentionally omitted until a safe, read-only data source is chosen.

The header portrait is a 40x40 mosaic derived from the GitHub profile avatar. The original `avatar.jpg` stays local and is ignored by Git; only the derived color grid is committed. SVG cards contain their own small CSS animations and include a reduced-motion fallback. Each image also has alt text in the root README.
