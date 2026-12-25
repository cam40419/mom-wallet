# The Mom Wallet

A mobile-first Christmas coupon wallet, built with plain HTML, CSS and JavaScript. Eight swipeable gift cards, local redemption tracking, undo, and an unlimited hugs pass.

## Quick start

No packages, backend, API keys, or build process required.

```bash
python -m http.server 8000
```

Open http://localhost:8000/ in a browser. Double-clicking index.html also works for most features, though serving over HTTP is recommended for development.

## Project files

- `index.html`: document structure, greeting, wallet and confirmation dialog.
- `styles.css`: layout, responsive design, individual coupon artwork, and print styles.
- `coupons.js`: coupon definitions, titles, descriptions, colors and redemption rules.
- `wallet.js`: navigation, redemption, undo, local storage and link sharing.
- `.nojekyll`: lets GitHub Pages serve the static files without Jekyll.

## Deploy to GitHub Pages (free with a public repository)

1. Sign in at https://github.com/new and create an empty public repository named `mom-wallet`. Do not initialize it with a README, license, or gitignore.
2. From this project directory, push your existing Git repository:

   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/mom-wallet.git
   git push -u origin main
   ```

3. In your GitHub repository, go to Settings > Pages. Under Build and deployment, choose Deploy from a branch, select `main` and `/(root)`, then Save.
4. Once the deployment completes, share the URL displayed in Settings > Pages. The usual project URL is `https://YOUR_USERNAME.github.io/mom-wallet/`.

Future changes can be committed and pushed normally; Pages will publish the new version.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Other static hosts

The site can be deployed to any static web host with no build command, using this directory as the publish directory. Do not upload the .git directory as website assets. Netlify and Cloudflare Pages are examples.

## Customize

Modify the objects in coupons.js. Keep the `id` properties stable so an existing recipient's local redemption history remains associated with the right coupons. The `unlimited` property prevents a coupon from being consumed. Edit styles.css to change the appearance.

## Privacy and storage

The gift is static: redemption history is stored in localStorage in the current browser, not on a server. No analytics or account sign-in are required. Redemption cannot be synchronized across browsers, devices, or hosting origins; clearing browser storage resets it. No contact information or secret credentials are included.

The HTML requests that search engines not index the page, but this is not an access-control measure. Anyone with a public hosting URL can view the gift; public Git repositories also make the source publicly accessible.
