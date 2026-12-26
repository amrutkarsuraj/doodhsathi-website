# DoodhSathi website

The public site for the DoodhSathi app. Vite and Three.js, no backend.

    npm install
    npm run dev       # work on it
    npm run build     # writes dist/

Upload everything inside `dist/` to `public_html` on the host.

The contact form (`src/new/contact.js`) posts to `public/contact.php`, which emails it,
so the host needs PHP with mail switched on. The address stays out of git: create
`public/contact-config.php` with

    <?php
    return ['to' => 'you@example.com', 'from' => 'website@your-domain.com'];

then build and upload. Mail is most likely to reach the inbox when `from` is a real
mailbox on the site's own domain. The form cannot send from `npm run dev`.

There are two pages. `index.html` is the main page: it asks what a can is worth and
shows the real app; its code is in `src/new/` (`main.js` steps and buttons, `scene.js` 3D window, the
pouring can and the lifted pieces, `paper.js` the PDF receipt and farmer cards, `notes.js` the falling rupee notes, `yourcan.js` the calculator's can,
`things.js` the computer, pen drive and PIN pad, `liquid.js` the moving edges,
`tour.js` the clickable home screen (the dashboard steps above it are in `main.js`), `mr.js` Marathi, `style.css`). `looks.html` is the earlier
design with the six looks, kept aside: nothing links to it and search engines are
asked to skip it. The main page's pictures in `public/app/` are taken from the app with
invented farmers; retake them when the app's screens change.

| To change | Edit |
|---|---|
| WhatsApp, phone, email | `src/site.config.js` |
| Where the contact form's mail goes | `public/contact-config.php` (see below) |
| Main page: English text | `index.html` |
| Main page: Marathi text | `src/new/mr.js`, same keys as `data-t` in `index.html` |
| Earlier design: English text | `looks.html` |
| Opening and footer look | `look` in `src/site.config.js`: 1 Warli painting, 2 photographs, 3 stitched quilt, 4 pen on a register page, 5 giant letters, 6 collection centre |
| Quilt, pen drawing | `src/look3.js`, `src/look4.js`; the cow shapes are in `src/cows.js` |
| Earlier design: Marathi text | `src/mr.js`, same keys as `data-t` in `looks.html` |
| Sample rates in the demo | `src/rates.js` |
| 3D milk can and the pour | `src/hero.js` |
| 3D rate chart | `src/ratechart.js` |
| Village paintings, opening and footer | `tools/warli.py`, then `python3 tools/warli.py` |
| Scroll animation | `src/motion.js`, and the end of `src/style.css` |

The demo repeats the app's rate and lacto formulas in `src/rates.js`. If they
change in the app, change them there too.

`design-1/` is the first design and `design-2/` the one with hills and a sunrise.
To return to one, copy its `index.html` and `src/`
over the current ones (this replaces the main page). Delete the folders when you no longer want them.

Compare the looks at `/looks.html?look=1` to `/looks.html?look=6`. `option-1/` is a saved copy of the
Warli version from before the second look was added.

Option 2 uses Panshet.jpg by Vijayshinare (CC BY-SA 4.0), so the credit line in the
footer must stay. The herd photo is CC0; the cows in options 3 and 4 are traced from it. Files are in `public/photos/`.
