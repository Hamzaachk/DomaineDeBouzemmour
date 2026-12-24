# Domaine de Bouzemmour

A static, multilingual olive farm website for Bouzemmour, near Essaouira, Morocco.

## Preview

Open `index.html` directly, or run `python3 -m http.server 8000` in this directory and visit [localhost](http://localhost:8000/). No build or installation is required.

## Repository layout

Keep `index.html` in the repository root alongside the other files and folders. All local assets use relative paths.

- `index.html` contains the structure and the main French copy.
- `style.css` controls layout, animation, mobile and right-to-left styling.
- `language.js` contains translations, captions and film text.
- `site.js` handles scrolling, the gallery, the 28-second photo film and WhatsApp drafts.
- `images/`, `media/`, `fonts/` and the SVG files contain the assets. Retain the font licenses.

## Maintenance

Search all three HTML and JavaScript files for the harvest year, price, container size and phone number when changing the offer. Test French, English and Arabic with `?lang=fr`, `?lang=en` and `?lang=ar`. Orders open a draft for the visitor to send in WhatsApp. The site has no payment processing or order database.

A public repository exposes the photos and business contact information. This export is independent of the original hosted site.
