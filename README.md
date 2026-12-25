# The Mom Wallet

A mobile-first Christmas coupon wallet, built with plain HTML, CSS and JavaScript. An illustrated collection of eight swipeable gift cards, local redemption tracking, undo, and an unlimited hugs pass.

## Quick start

No packages, backend, API keys, or build process required.

```bash
python -m http.server 8000
```

Open http://localhost:8000/ in a browser. Double-clicking index.html also works for most features, though serving over HTTP is recommended for development.

## Project files

- `index.html`: document structure, greeting, wallet and confirmation dialog.
- `styles.css`: layout, responsive design, typography, and print styles.
- `art.js` contains the original SVG illustrations. DM Sans and Caveat are hosted locally with their licenses.
- `coupons.js`: coupon definitions, titles, descriptions, colors and redemption rules.
- `wallet.js`: navigation, redemption, undo, local storage and link sharing.
- `.nojekyll`: lets GitHub Pages serve the static files without Jekyll.

## GitHub Pages

[Mom’s Wallet](https://cam40419.github.io/mom-wallet/) publishes from the root of main on every push.

## Customize

Modify the objects in coupons.js. Keep the `id` properties stable so an existing recipient's local redemption history remains associated with the right coupons. The `unlimited` property prevents a coupon from being consumed. Edit styles.css to change the appearance.

## Privacy and storage

The gift is static: redemption history is stored in localStorage in the current browser, not on a server. No analytics or account sign-in are required. Redemption cannot be synchronized across browsers, devices, or hosting origins; clearing browser storage resets it. No contact information or secret credentials are included.

The HTML requests that search engines not index the page, but this is not an access-control measure. Anyone with a public hosting URL can view the gift; public Git repositories also make the source publicly accessible.


Keep the expandable gift list in index.html in sync with coupons.js for browsers without scripts. Bump the asset query versions in index.html when changing the scripts or styles.
