# Regex Builder and Tester - Free Demo

A free browser demo of a regex builder and tester for developers. Type a pattern, set the flags, paste test text and see every match highlighted, with numbered and named groups listed. Matching runs in your browser.

**[Buy the full version](https://tpt12.gumroad.com/l/regex-builder-tester)** | **[Try the free demo](https://tpt-ai.github.io/regex-builder-tester/)**

## Screenshots

![Demo, desktop view](01-demo.png)
![Demo, phone-width view](02-phone.png)

## What it does

- Pattern box with flags g, i, m, s, u and y
- Live match highlighting in your test text
- Match list with index, length, numbered and named capture groups
- Seven starter patterns (email, URL, date, phone, hex colour, words, named groups)
- Clear error for an invalid pattern
- Matching runs in a background worker and stops after 1.5 s, so a runaway pattern cannot freeze the page

## How to use

1. Pick a starter pattern or type your own.
2. Set the flags you need.
3. Paste test text and check the highlighted matches and the match list.
4. Fix any error shown for an invalid pattern.

## Free demo and full version

**Free demo includes:**

- JavaScript regex flavour only
- Up to 500 matches shown; test text up to 100,000 characters
- No saved pattern library, no plain-English explanations, no export

**Full version adds:**

- Saved pattern library
- Plain-English explanation of any pattern
- Export

## Get the full version

**[Buy the full version on Gumroad](https://tpt12.gumroad.com/l/regex-builder-tester)**

What you get:

- The pre-built version, ready to open (no build step)
- Runs from one folder, no install
- Updates as stated on the Gumroad listing

## Privacy

Nothing is uploaded. Matching runs in your browser.

## Run locally

Open `index.html` in a browser (no build step), or run `python -m http.server` in this folder and visit http://localhost:8000.

## Licence

Dual-licensed under MIT OR Apache-2.0. See [LICENSE](LICENSE), [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).

The paid full version is sold separately on Gumroad and is not covered by this licence.

## Disclaimer

The demo uses JavaScript's regex rules. Other engines (PCRE, Python, .NET) can behave differently, so test in your target language.
