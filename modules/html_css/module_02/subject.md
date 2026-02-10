# Module 02 — Build a Landing Page

## Objective

Combine everything from modules 00 and 01 to build a complete medieval-themed
landing page, similar to the project's `frontend/src/pages/Landing/Landing.tsx`
and its accompanying `Landing.css`.

## Project Reference

The actual ft_transcendence landing page:
- Centers content vertically and horizontally with **flexbox**
- Uses a **black background** with **white text** (`#000` / `#fff`)
- Applies a **monospace font** (`'Courier New'`)
- Has a **glowing title** with `text-shadow: 0 0 10px #fff`
- Features a **hover effect** on the enter button that inverts colors

```css
/* From Landing.css */
.btn-enter:hover {
    background: white;
    color: black;
    box-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
}
```

## Exercises

| Exercise | Topic                        | Focus Areas                              |
| -------- | ---------------------------- | ---------------------------------------- |
| `ex00`   | Structure the Landing Page   | Semantic HTML, sections, navigation      |
| `ex01`   | Dark Theme & Custom Fonts    | Colors, fonts, backgrounds, text-shadow  |
| `ex02`   | Effects & Animations         | Hover effects, transitions, keyframes    |
