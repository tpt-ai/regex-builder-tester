# Regex Builder & Tester – Free Demo

Browser-based regex tester. Static HTML/CSS/JS, no backend, works on GitHub Pages. Nothing is uploaded; matching runs in your browser (JavaScript regex flavour).

**[Buy the full version](https://tpt12.gumroad.com/l/regex-builder-tester)** <!-- placeholder: fill in when the listing exists; also BUY_URL in app.js -->

## What the demo does
- Pattern box with flags g, i, m, s, u, y
- Live match highlighting in your test text
- Match list with index, length, numbered capture groups and named groups
- 7 starter patterns (email, URL, date, phone, hex colour, words, named groups)
- Clear error for invalid patterns
- Safety: matching runs in a background worker and is stopped after 1.5 s (catastrophic backtracking); empty matches are handled; at most 500 matches shown; test text capped at 100,000 characters

## Demo limits
- JavaScript regex only
- No saved pattern library, no plain-English explanations, no export. Those three buttons are locked and show an upsell popup.

## Full version
Adds a saved pattern library, plain-English explanation of any pattern, and export.

## Run
Open `index.html` in a browser, or `python -m http.server` and visit http://localhost:8000.

## Licence

Dual-licensed under MIT OR Apache-2.0. See [LICENSE](LICENSE), [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).

The paid full version is sold separately on Gumroad and is not covered by this licence.
