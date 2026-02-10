# Exercise 03 — Responsive Design

## Quest: The Adaptable Battle Map

Make a page that looks great on mobile phones, tablets, and desktop screens using
CSS media queries.

## Instructions

1. You're given an HTML page with a battle results dashboard
2. Create `style.css` implementing a **mobile-first** approach:

### Base styles (mobile, < 600px):
- `.dashboard`: `padding: 10px`
- `.stats-grid`: `display: flex`, `flex-direction: column`, `gap: 12px`
- `.stat-card`: `padding: 16px`, `background: #1a1410`, `border-radius: 8px`,
  `border-left: 4px solid #d4a574`
- `.battle-log`: single column, `font-size: 0.9rem`

### Tablet (≥ 600px):
- `.stats-grid`: `flex-direction: row`, `flex-wrap: wrap`
- `.stat-card`: `flex: 1 1 calc(50% - 12px)` (2 columns)
- `h1`: increase to `2rem`

### Desktop (≥ 900px):
- `.stat-card`: `flex: 1 1 calc(25% - 12px)` (4 columns)
- `.dashboard`: `max-width: 1000px`, `margin: 0 auto`
- `.battle-log`: `font-size: 1rem`

## Key Concepts

- **Mobile-first**: Write base CSS for mobile, then add `@media (min-width: ...)` for larger screens
- **`@media`**: Conditional CSS rules based on viewport size
- **`calc()`**: Compute values like `calc(50% - 12px)`
- **Viewport meta tag**: `<meta name="viewport" ...>` enables proper mobile rendering

## Project Reference

The ft_transcendence project uses `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`
in `frontend/index.html`. The game UI uses `clamp(10px, 1.1vw, 12px)` for responsive font sizing.

## Files to Submit

```
ex03/
├── index.html
└── style.css
```
