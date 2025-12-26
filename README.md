# Resume Generator (Pure HTML/CSS/JS)

Quick interactive resume builder that runs entirely in the browser — no frameworks or build steps required.

## Features ✅
- Enter personal details, summary, skills, experience and education.
- Dynamic add/remove for skills, experience and education entries.
- Live formatted **Preview** using an HTML template.
- **Download as PDF** via the browser Print dialog (window.print) — print layout optimized.
- Responsive layout and **print-friendly CSS** for good PDF output.
- Compact mode ("short & sweet") to generate a condensed one-page resume.
- Subtle animations for a polished UX.

## How to use 🔧
1. Open `index.html` in your browser (double-click or serve via a simple static server).
2. Fill in **Personal**, **Summary**, **Skills**, **Experience**, and **Education**.
3. Click **Preview** to render the formatted resume in the right pane.
4. Click **Download PDF** — this opens the print dialog; choose "Save as PDF" in your browser.

Tips: Use the Preview button before printing to make sure everything looks right. The print stylesheet hides the editor and shows only the resume.

## Files
- `index.html` — main UI and structure
- `css/style.css` — styling, animations and print rules
- `js/script.js` — application logic (vanilla JS)

## Notes
- Built for speed and simplicity with no external libs. If you want multi-template support or direct PDF generation (without using Print dialog), I can add additional templates and a small client-side PDF library.

Enjoy! 🎉
