# Exercise 00 — Selectors, Colors & Fonts

## Quest: Style the Character Sheet

Apply CSS selectors, colors, and fonts to transform a plain character sheet into
a readable, styled page.

## Instructions

1. You're given an `index.html` with a character sheet structure
2. Create a `style.css` file (linked in the HTML) that:
   - Sets the **body** font to `'Segoe UI', sans-serif` with a dark background
     (`#1a0f0a`) and light text (`#e8dcc8`)
   - Styles `h1` with color `#d4a574` (gold), `font-size: 2.5rem`, and
     `letter-spacing: 2px`
   - Styles `h2` with color `#a8926e` and `text-transform: uppercase`
   - Styles all elements with class `.stat` to have `color: #6688ee` and
     `font-family: monospace`
   - Styles the element with id `#character-name` to have `font-size: 3rem`
     and `color: #ffd700`
   - Styles all `<li>` elements with `padding: 4px 0`

## Key Concepts

- **Element selector**: `h1 { }` — targets all `<h1>` tags
- **Class selector**: `.stat { }` — targets `class="stat"`
- **ID selector**: `#character-name { }` — targets `id="character-name"`
- **Property: `color`** — text color
- **Property: `font-family`** — typeface
- **Property: `font-size`** — text size (use `rem` for scalability)

## Project Reference

`PanelPlayer.tsx` uses the same font: `fontFamily: "'Segoe UI', sans-serif"` and
similar gold colors from the `THEME` object (`textPrimary`, `goldLight`).

## Files to Submit

```
ex00/
├── index.html
└── style.css
```
