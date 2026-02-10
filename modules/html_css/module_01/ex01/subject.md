# Exercise 01 — Box Model

## Quest: The Inventory Grid

Master the CSS box model by styling inventory cards with margin, padding, and borders.

## Instructions

1. You're given an HTML file with 4 inventory item cards
2. Create `style.css` that:
   - Sets `* { box-sizing: border-box; }` (include padding in width)
   - Body: dark background (`#0d0d0d`), `color: #e8dcc8`, `padding: 20px`
   - `.inventory-grid`: use it as a container (you'll add flex in the next exercise;
     for now just `margin: 20px 0`)
   - `.item-card`:
     - `width: 250px`
     - `padding: 20px`
     - `margin: 10px`
     - `border: 2px solid #d4a574`
     - `border-radius: 8px`
     - `background-color: #1a1410`
   - `.item-name`: `font-size: 1.3rem`, `margin-bottom: 8px`, `color: #ffd700`
   - `.item-rarity` with class `.legendary`: `color: #ff8000`, `font-weight: bold`
   - `.item-rarity` with class `.rare`: `color: #6688ee`
   - `.item-rarity` with class `.common`: `color: #aaa`
   - `.item-stats`: `margin-top: 12px`, `padding-top: 12px`,
     `border-top: 1px solid #333`

## Key Concepts

- **Content** → **Padding** → **Border** → **Margin**
- `box-sizing: border-box` makes padding included in the width
- `border-radius` rounds corners
- Combining borders and backgrounds creates card-like UI elements

## Project Reference

`PanelPlayer.tsx` uses `padding: 14` and `borderBottom` for section dividers.
The game's THEME uses panel borders (`panelBorder`) to separate stat sections.

## Files to Submit

```
ex01/
├── index.html
└── style.css
```
