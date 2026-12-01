# CoinCub Junior visual prototype

This is a local, browser-based design prototype for understanding the 15 screens and core flows described in the CoinCub Junior prototype brief.

It is **not** the production Android app. It has no backend, real authentication, payment connection, analytics or real data.

## Run locally

1. Open a terminal in this folder.
2. Run:

   ```text
   npm start
   ```

3. Open:

   ```text
   http://localhost:4317
   ```

No package installation is required.

## Included

- All 8 parent screens
- All 7 child screens
- Parent and child navigation
- Interactive top-up flow
- Task completion and approval
- Jar controls and transfer approval
- Savings goal, giving and money-tip interactions
- Responsive phone preview

## Important design note

The supplied CoinCub Junior logo is used without redrawing, recolouring, stretching or cropping it. The mobile welcome screen uses the background-free version at `assets/coincub-logo-transparent.png`.

The character artwork under `assets/characters` was generated specifically as original concept art for this prototype. It must still be reviewed and approved by the client before production use. Optimized WebP copies are used in the interface for faster loading while the source PNG files are retained.

On mobile, use the Parent/Child switch, previous/next arrows, or the current-screen menu to review every prototype screen.

The current client-selected palette is applied to parent and child screens:

- Primary teal `#0B9F94`
- Dark teal `#08786F`
- Mint `#A9E3D3`
- Warm yellow `#FFCC6B`
- Soft coral `#FFD9DC`
- Lime accent `#B9EF59`
- Pale blue background `#F2F4FF`
- Dark navy text `#16213D`

Typography follows the build brief and is bundled for offline use:

- Poppins SemiBold/Bold for titles, numbers and buttons
- Nunito Regular/Bold for body text
