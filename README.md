# DoodhSathi website

The public site for the DoodhSathi app. Vite and Three.js, no backend.

    npm install
    npm run dev       # work on it
    npm run build     # writes dist/

Upload everything inside `dist/` to `public_html` on the host.

There are two pages. `index.html` is the site with the six looks. `new.html` is the
separate whole-page design that asks what a can is worth and shows the real app;
its code is in `src/new/` (`main.js` steps and buttons, `scene.js` 3D window, the
pouring can and the lifted pieces, `paper.js` the printed slips, `yourcan.js` the calculator's can,
`tour.js` the clickable home screen, `mr.js` Marathi, `style.css`). To put it live,
rename it to `index.html` (keep the old one under another name) and update
`vite.config.js`. Its pictures in `public/app/` are taken from the app with
invented farmers; retake them when the app's screens change.

| To change | Edit |
|---|---|
| WhatsApp, phone, email | `src/site.config.js` |
| English text | `index.html` |
| Opening and footer look | `look` in `src/site.config.js`: 1 Warli painting, 2 photographs, 3 stitched quilt, 4 pen on a register page, 5 giant letters, 6 collection centre |
| Quilt, pen drawing | `src/look3.js`, `src/look4.js`; the cow shapes are in `src/cows.js` |
| Marathi text | `src/mr.js`, same keys as `data-t` in `index.html` |
| Sample rates in the demo | `src/rates.js` |
| 3D milk can and the pour | `src/hero.js` |
| 3D rate chart | `src/ratechart.js` |
| Village paintings, opening and footer | `tools/warli.py`, then `python3 tools/warli.py` |
| Scroll animation | `src/motion.js`, and the end of `src/style.css` |

The demo repeats the app's rate and lacto formulas in `src/rates.js`. If they
change in the app, change them there too.

`design-1/` is the first design and `design-2/` the one with hills and a sunrise.
To return to one, copy its `index.html` and `src/`
over the current ones. Delete the folders when you no longer want them.

Compare the looks at `/?look=1` to `/?look=6`. `option-1/` is a saved copy of the
Warli version from before the second look was added.

Option 2 uses Panshet.jpg by Vijayshinare (CC BY-SA 4.0), so the credit line in the
footer must stay. The herd photo is CC0; the cows in options 3 and 4 are traced from it. Files are in `public/photos/`.
