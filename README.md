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
- Wordle-style secret password and a secret menu with up to three choices
- Payout review and payment preference for the café menu (demo only; no payment processing)
- Local browser saving via `localStorage`
- Responsive layout for phones and desktop

## Edit the choices
Change `moods`, `modelCategories`, `fightTypes`, `locations`, `collections`, and `menu` in `data.js`. Each menu entry is `[item name, collection name]`.

## Add or rename models
For each model category, add or rename its three model folders under `assets/<category>/`. The site reads the folder names from the public GitHub repository, so those names appear as the choices. Put an image named `pic1.png`, `pic1.jpg`, `pic1.webp`, or another supported image format inside a model folder to show it on the card. The default folders are named `Model 1`, `Model 2`, and `Model 3`.

The secret-menu Wordle answer is `MODEL`. This is a front-end demo only; it is not a secure password gate, and payout does not process payments.

## Notes
This is a demo selection flow. It stores selections in the browser's `localStorage` and does not collect personal data or process payments.
