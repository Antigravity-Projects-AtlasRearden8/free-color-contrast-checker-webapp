# Plain-English Color Contrast Checker

An offline, zero-dependency HTML/JS tool that checks text and background color contrast, explains WCAG AA/AAA results in plain English, and offers one-click color nudges to make failing text readable.

Built by **Asdale Dynamics, LLC**.

## Features

- **100% Offline:** Open `index.html` directly in any browser—no internet, no build step, no tracking.
- **Plain-English Results:** Translates WCAG 2.1 contrast ratios into clear guidance for body text, large headings, phones, and printed handouts.
- **Live Readability Preview:** See your exact colors on a heading, bold subheading, paragraph, and button.
- **One-Click Color Fix:** Nudge a failing text color darker or lighter to pass AA (4.5:1) or AAA (7.0:1) while keeping your original hue.

## Usage

Open `index.html` directly in your browser, or serve the folder locally:

```bash
# Option 1: Open directly in your default browser (Linux)
xdg-open index.html

# Option 2: Serve locally with Python
python3 -m http.server 8000
```

Run the automated offline test suite (requires Node.js 18+):

```bash
node --test
```

## License

MIT License — Copyright (c) 2026 Asdale Dynamics, LLC. See [LICENSE](LICENSE).
