# CBZ Round Savings Account — Prototype

This repository contains a static prototype for the "CBZ ROUND SAVINGS ACCOUNT" (client-only demo) built to test flows for informal group savings (rounds/stokvels).

What this branch contains
- index.html: Single-page prototype with Landing, Create/Join, KYC (simulated), Dashboard, Contribution flow, History and Maturity celebration.
- styles.css: Simple styles.
- app.js: Vanilla JS logic using localStorage so you can create groups, add members, make simulated contributions, and download simple receipts.

How to test locally
1. Clone the repo and checkout the branch `prototype-site`:
   git clone https://github.com/giftmotsi13-svg/CBZ-ROUND-SAVINGS-ACCOUNT.git
   cd CBZ-ROUND-SAVINGS-ACCOUNT
   git checkout prototype-site
2. Open `index.html` in your browser.

Publishing to GitHub Pages
- Option A (recommended): Set Pages to publish from branch `prototype-site` and root. Go to repository Settings → Pages → Source → choose `prototype-site` branch and `/ (root)` folder.
- Option B: Merge `prototype-site` into your default branch (e.g., `main`) and enable Pages on the default branch.

Notes
- This is a demo/prototype only — no server, no real payments, no personal data transmitted. All data is stored in your browser localStorage.
- 3D visuals are represented with simple SVG placeholders. You can replace visuals with real glTF models or Lottie animations later.

If you want, I can:
- Create a gh-pages branch and enable GitHub Pages for you (I can push to the default branch or create PRs if you prefer).
- Swap in glTF 3D assets and Lottie animations.
- Add a simple backend (serverless function) to persist data.

Tell me if you want me to enable Pages on `prototype-site` or push to a different branch.
