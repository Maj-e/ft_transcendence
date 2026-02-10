# Exercise 02 — Flexbox Layout

## Quest: The Party Formation

Use CSS Flexbox to arrange a party of adventurers in a flexible, responsive layout.

## Instructions

1. You're given an HTML file with 5 party member cards
2. Create `style.css` that:
   - `.party-container`:
     - `display: flex`
     - `flex-wrap: wrap` (allow cards to wrap to next line)
     - `justify-content: center` (center horizontally)
     - `align-items: stretch` (equal height cards)
     - `gap: 16px`
   - `.party-member`:
     - `flex: 0 1 200px` (don't grow, can shrink, base width 200px)
     - `padding: 20px`
     - `border: 2px solid #444`
     - `border-radius: 10px`
     - `background: #1a1410`
     - `text-align: center`
   - `.member-icon`: `font-size: 3rem`, `margin-bottom: 10px`
   - `.member-name`: `color: #ffd700`, `font-size: 1.2rem`, `font-weight: 700`
   - `.member-class`: `color: #a8926e`, `font-size: 0.9rem`
   - `.hp-bar` container: `height: 8px`, `background: #333`, `border-radius: 4px`,
     `margin-top: 10px`, `overflow: hidden`
   - `.hp-fill`: `height: 100%`, `border-radius: 4px`, `background: #44cc44`
     (width set inline in HTML)

## Key Concepts

- `display: flex` — Enables flex container
- `flex-wrap: wrap` — Items wrap to next line
- `justify-content` — Main axis alignment (center, space-between, etc.)
- `align-items` — Cross axis alignment
- `gap` — Space between flex items
- `flex: grow shrink basis` — How items size themselves

## Project Reference

`Landing.css` uses flexbox: `display: flex; flex-direction: column; justify-content: center; align-items: center;`
`PanelPlayer.tsx` uses `display: 'flex', gap: 6, alignItems: 'center'` for AP pips.

## Files to Submit

```
ex02/
├── index.html
└── style.css
```
