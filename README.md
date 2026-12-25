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


Keep the expandable gift list in index.html in sync with coupons.js. Bump asset versions when changing scripts or styles.

## Private scrapbook

The gift cards are public. Signed-out redemptions stay in this browser. Open Scrapbook to sign in and optionally merge local gifts. Signed-in redemptions update live. Reopen Scrapbook to refresh memories. Photos are compressed JPEG copies, with up to ten per entry. Keep your originals. Download a JSON backup from Account & backup and store it privately.

## Firebase setup

1. In Firebase Authentication, enable Email/Password, add the two users and authorize cam40419.github.io.
2. Create the default Firestore database in production mode. Publish firestore.rules in the Rules tab for this dedicated project. GitHub Pages does not deploy rules.
3. In Firestore Data, create walletMembers with one document per authorized account. Use each Authentication UID as the document ID and add a boolean member field set to true. Access is determined by document existence. Delete the document to revoke access. Never enable public database access.
4. Sign in on both devices and verify that a sample memory appears after reopening Scrapbook. Sign out on shared devices.

The Firebase web config is public. Keep passwords, admin credentials and backups out of this repository. Photos live in Firestore documents under walletMemories, without Cloud Storage.
