# Mona portfolio: how to use

Files: `index.html` (landing page) plus one page per category, `styles.css`, `script.js`, `assets/` (site images), `media/<category>/` (your project files).

## Add a project file
1. Put the file in `media/<category>/` (PDF, TIFF, MP4, PNG, JPEG or GIF).
2. Open that category's HTML file and find a slot: `<div data-slot="" data-src="" ...>`.
3. Set the path: `data-src="media/ui-ux/my-project.pdf"`.
4. Optional cover image for PDF/TIFF/MP4: `data-poster="media/ui-ux/cover.jpg"`.
5. Edit the caption text (category, title, description) under the slot in the same file.

Need more slots? Copy a whole slot box (the outer `<div>` with the border and its caption) and paste it next to the others.

## Publish on GitHub Pages
Upload everything in this folder to a GitHub repository, then Settings > Pages > deploy from the main branch (root). GitHub Pages limits: keep each file under 100 MB and the site under about 1 GB.
