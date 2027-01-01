# Café of Mama

A mobile-first, static experience built with plain HTML, CSS and JavaScript.

## Run it
Open `index.html` in a browser, or publish the contents of this folder to the root of a GitHub Pages repository.

## Included
- Guest name and mood selection
- Model-category selection
- Three folder-driven models per category, with optional `pic1` images
- Fight or serve branch
- Fight-style and location choices
- Ten editable café collections
- Café menu with multiple item selection
- Six-clue secret-password puzzle and a secret menu with up to three choices
- Payout review and payment preference for the café menu (demo only; no payment processing)
- Local browser saving via `localStorage`
- Responsive layout for phones and desktop

## Edit the choices
Change `moods`, `modelCategories`, `fightTypes`, `locations`, `collections`, and `menu` in `data.js`. Each menu entry is `[item name, collection name]`.

## Add or rename models
For each model category, add or rename its three model folders under `assets/<category>/`. The site reads the folder names from the public GitHub repository, so those names appear as the choices. Put a supported image file in a model folder to show it on the card. The site prefers a file named `pic1.*`; otherwise, it uses the first supported image file by name (AVIF, BMP, GIF, JPG/JPEG, PNG, SVG, or WebP).

Solve the six password clues to reveal `MOMMYY`, then enter that password to open the secret menu. This is a front-end demo only; the password is not secure, and payout does not process payments.

## Notes
This is a demo selection flow. It stores selections in the browser's `localStorage` and does not collect personal data or process payments.
