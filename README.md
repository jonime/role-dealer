# Role Dealer

Privately deal roles for *The Resistance: Avalon* or the original *The Resistance* on one phone. Both games support 5–10 players and optional names. Avalon also offers the four optional characters from the original box. Everyone reveals their own role and permitted information, hides the screen and passes the phone.

[Product specification](docs/plan.md) · [Avalon setup](docs/avalon.md) · [The Resistance setup](docs/resistance.md)

## Play and install

1. Open [Role Dealer](https://roledealer.app/) online and choose **Start playing** to open Setup and let the browser cache the app.
2. Tap **Install app** on Setup when your browser offers it. You can also install from the Android Chrome menu. On iPhone Safari, use **Share → Add to Home Screen** as shown on Setup.
3. Reopen the app once online from its icon if your browser uses separate storage for installed apps. When the offline cache is ready, you can reopen Role Dealer and deal with airplane mode on.
4. Choose a game and player count, then set any optional roles. Add names if helpful, then deal and pass the phone to the player named on the screen. Hold and release to reveal your role, or activate the control twice using a keyboard or assistive technology. Tap **Hide & pass** to cover your role immediately. After the tabletop game ends, use **Hold to reveal all roles** on Ready to play. Hold to start a new game or change setup when you are ready to discard the current deal.

Role Dealer remembers the last game you chose, shares the player count and names across games, and saves role preferences for each game on that device. The count adjusts to the supported range when you switch games. Names for seats above the current count are saved for later. Refreshing starts at setup and discards the active deal. Private reveals are hidden when the page is backgrounded. This flow helps prevent accidental exposure during normal play. Anyone with access to device memory, developer tools or screenshots can inspect secrets. When a new version is ready, choose **Update now** on Setup or **Hold to update** on Ready to play if you are ready to discard the current deal. The app reloads and keeps your saved setup. If your device is still running the older version without an update button, close all Role Dealer tabs and installed app windows, then reopen it online once.

## Develop and verify

Use the Node 24 LTS version in `.nvmrc`.

```sh
nvm use
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The development server serves the landing page at `/` and Setup at `/play/`. The production build and preview default to the `/role-dealer/` base path. To test the custom-domain root locally, set `ROLE_DEALER_BASE_PATH=/` when running the build, preview, or browser tests. The browser suite starts its own production preview on port 4173. Set `ROLE_DEALER_CHROMIUM` to use an existing compatible Chromium binary.

## Deploy

Set the repository’s **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The Pages workflow builds and publishes `dist/` on pushes to `main` or when run manually. It uses the base path reported by GitHub Pages for app assets, the service worker scope, and the app start URL.

For `roledealer.app`, verify the domain in the GitHub account’s **Settings → Pages**, then set the DNS records and add the domain under the repository’s **Settings → Pages → Custom domain**. Run **Deploy to GitHub Pages** again after saving the domain. Enable **Enforce HTTPS** once GitHub has issued the certificate. [GitHub Pages custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

Release checks include refreshing the landing page and Setup, opening an existing home-screen install after applying the update, and launching into Setup offline after the first online load. The custom domain has its own saved setup preferences and offline cache. Existing home-screen users from the previous GitHub Pages origin can install Role Dealer again from the new domain.
