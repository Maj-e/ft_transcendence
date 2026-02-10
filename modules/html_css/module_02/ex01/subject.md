# Exercise 01 — Dark Theme & Custom Fonts

## Quest: The Dark Enchantment

Transform the landing page from ex00 into a dark, medieval-themed masterpiece
matching the ft_transcendence aesthetic.

## Instructions

Starting from the ex00 solution, update `style.css` to apply:

1. **Dark theme**:
   - Body: `background-color: #000`, `color: #e8dcc8`
   - Use a dark-to-darker gradient on the hero: `background: linear-gradient(180deg, #0a0a0a 0%, #1a0f0a 100%)`

2. **Custom fonts**:
   - Body: `font-family: 'Courier New', Courier, monospace` (matching Landing.css)
   - `.logo`: `font-size: 2rem`, `letter-spacing: 0.5rem`, `color: #fff`
   - `.hero-title`: `font-size: 4rem`, `text-shadow: 0 0 10px #fff` (glow effect)
   - `.hero-subtitle`: `opacity: 0.8`, `font-size: 1.5rem`

3. **Navbar**:
   - `background: rgba(0, 0, 0, 0.9)`, `position: sticky`, `top: 0`, `z-index: 100`
   - Links: `color: #d4a574`, no underline

4. **Cards**:
   - `.feature-card`: `background: #111`, `border: 1px solid #333`, `border-radius: 12px`
   - `.class-preview`: `background: #0d0d0d`, `border: 2px solid #444`, `border-radius: 10px`

5. **Button**:
   - `.btn-play`: `background: transparent`, `border: 2px solid white`, `color: white`,
     `text-transform: uppercase`, `letter-spacing: 3px`

6. **Footer**:
   - `background: #0a0a0a`, `border-top: 1px solid #222`, `color: #666`
   - Links: `color: #d4a574`

## Project Reference

From `Landing.css`:
```css
.landing-container {
    background-color: #000;
    color: white;
    font-family: 'Courier New', Courier, monospace;
}
.landing-content h1 {
    text-shadow: 0 0 10px #fff;
}
```

## Files to Submit

```
ex01/
├── index.html
└── style.css
```
