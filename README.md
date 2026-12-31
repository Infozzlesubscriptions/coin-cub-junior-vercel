# CoinCub family visual prototype

This is a local browser-based design prototype for reviewing the CoinCub developer guide v2.0 (17 December 2026). The older build brief is superseded where it conflicts.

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

- Guardian welcome, local profile setup, identity/product overview, and family dashboard.
- Junior, CoinCub and Roar experiences with shared-device activation, PIN checks and Home / Earn / Goals / Play.
- From Child sign in, select **Just exploring? Take a tour** to try any age group without a PIN or invite. Tour activity is discarded on exit.
- Per-child demo jars, top-ups, transaction history, goals, allowances and task assignments.
- One guardian inbox for spending, jar moves, offline giving, sibling transfers, goal contributions and task reviews.
- Five task templates, including KSh 0 tasks; six play-money mini-games; 18 tips per version.
- Sample family: guardian PIN `1234`; Amani `1111`, Baraka `2222`, Nia `3333`.
- Guardian PIN recovery uses a code saved from setup or **Settings**. The sample family starts with `demo@example.com` and recovery code `DEMO-COINCUB`. After a successful reset, sign in and save the new recovery code from Settings. Children ask a guardian to reset their PIN from Settings.

Demo accounts and their family records persist in **localStorage** for this browser and preview link, including PINs in plain text. Accounts are separate on `localhost` and the Wi-Fi preview. Use invented details only. Identity verification, OTP delivery, regulated financial products, provider settlement and the server-authorised ledger are outside the local prototype. Allowance runs are manual simulations; repeat rules and target dates are captured for review.

Guardian signup shows simulated SMS and email codes on screen before PIN setup. The password field is for the signup walkthrough and is never saved. Existing demo accounts can still sign in with their original contact and PIN.

Guardian and child verification status choices are for review. The one-time child invitation works only in the same browser; it expires after ten minutes and also requires the child's PIN. The sample Sharia interest action does not send or register details with any provider.

## Important design note

The welcome and sign-in screens, preview sidebar, and browser tab icon use the transparent CoinCub Junior logo at `assets/coincub-logo-transparent.png`.

The character artwork under `assets/characters` was generated specifically as original concept art for this prototype. It must still be reviewed and approved by the client before production use. Optimized WebP copies are used in the interface for faster loading while the source PNG files are retained.

On a desktop browser, the preview opens with a left-hand flow guide and Android, iPhone and iPad viewport presets. Screen shortcuts open an isolated sample family without a PIN. On phones and tablets the link opens directly in the app layout, where sign-in works normally. Append `?review=1` to open the guide on a large screen or `?app=1` to hide it.

The client-selected palette is applied to guardian and child screens:

- Primary teal `#087C73`
- Dark teal `#06665E`
- Mint `#A9E3D3`
- Warm yellow `#FFCC6B`
- Soft coral `#FFD9DC`
- Lime accent `#B9EF59`
- Pale blue background `#F2F4FF`
- Dark navy text `#16213D`

Typography follows the build brief and is bundled for offline use:

- Poppins SemiBold/Bold for titles, numbers and buttons
- Nunito Regular/Bold for body text
