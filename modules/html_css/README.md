# HTML & CSS — Learning Track

## What is HTML?

**HTML** (HyperText Markup Language) is the **structure** of every web page. It defines
*what* content appears on the page: headings, paragraphs, images, links, forms, and more.
Think of HTML as the **skeleton** of a medieval castle — it determines where the walls,
doors, and towers go.

### Key Concepts

| Concept       | Description                                                        |
| ------------- | ------------------------------------------------------------------ |
| **Tags**      | Building blocks like `<h1>`, `<p>`, `<div>`. Most have open/close |
| **Attributes**| Extra info on tags: `<img src="dragon.png" alt="A dragon">`        |
| **Nesting**   | Tags inside tags: `<div><p>Hello</p></div>`                        |
| **Doctype**   | `<!DOCTYPE html>` tells the browser "this is HTML5"                |

---

## What is CSS?

**CSS** (Cascading Style Sheets) is the **styling** layer. It defines *how* content looks:
colors, fonts, spacing, layout, animations. If HTML is the castle skeleton, CSS is the
**paint, banners, and decorations**.

### Key Concepts

| Concept          | Description                                                      |
| ---------------- | ---------------------------------------------------------------- |
| **Selectors**    | Target elements: `h1`, `.class`, `#id`, `div > p`               |
| **Box Model**    | Every element is a box: content → padding → border → margin      |
| **Flexbox**      | One-dimensional layout: align items in rows or columns           |
| **Responsive**   | Media queries adapt layout to screen size                        |

---

## Role in the ft_transcendence Project

```
frontend/
├── index.html          ← THE single HTML entry point (SPA)
├── src/
│   ├── pages/
│   │   ├── Landing/
│   │   │   ├── Landing.tsx
│   │   │   └── Landing.css   ← Dark theme, centered layout, glow effects
│   │   ├── home/
│   │   │   ├── Home.tsx
│   │   │   └── Home.css      ← Flexbox centering, gray background
│   │   └── Game/
│   │       ├── PanelPlayer.tsx  ← Inline CSS-in-JS (RPG stat panel)
│   │       └── HUD.tsx          ← Gradient overlays, positioned elements
├── tailwind.config.cjs          ← Tailwind CSS utility framework
└── postcss.config.cjs
```

- **`frontend/index.html`** is the single entry point. It contains `<div id="root"></div>`
  where React mounts the entire application.
- **`Landing.css`** uses pure CSS with a dark theme (`background-color: #000`), flexbox
  centering, `text-shadow` glow effects, and `transition` hover animations.
- **`Home.css`** uses flexbox for centering with a light gray background.
- **Tailwind CSS** is configured via `tailwind.config.cjs` for utility-first styling.
- Game components like `PanelPlayer.tsx` use **inline CSS objects** (CSS-in-JS pattern).

---

## Learning Resources

### Documentation
- [MDN Web Docs — HTML](https://developer.mozilla.org/en-US/docs/Web/HTML)
- [MDN Web Docs — CSS](https://developer.mozilla.org/en-US/docs/Web/CSS)
- [CSS-Tricks — Flexbox Guide](https://css-tricks.com/snippets/css/a-guide-to-flexbox/)
- [CSS-Tricks — Grid Guide](https://css-tricks.com/snippets/css/complete-guide-grid/)

### Video Tutorials
- [freeCodeCamp — HTML & CSS Full Course (YouTube)](https://www.youtube.com/watch?v=mU6anWqZJcc)
- [Kevin Powell — CSS (YouTube Channel)](https://www.youtube.com/@KevinPowell)
- [Fireship — CSS in 100 Seconds](https://www.youtube.com/watch?v=OEV8gMkCHXQ)

---

## Module Overview

| Module      | Topic                  | Exercises |
| ----------- | ---------------------- | --------- |
| `module_00` | HTML Basics            | 4         |
| `module_01` | CSS Fundamentals       | 4         |
| `module_02` | Build a Landing Page   | 3         |

Each exercise has:
- `subject.md` — Instructions and expected output
- Starter files (`index.html`, `style.css`)
- `solution/` — Complete reference implementation

> **RPG Theme**: All exercises use a medieval fantasy setting matching the
> ft_transcendence 42RPG game. You'll build pages for guilds, character sheets,
> spell books, and tavern menus!

---

## How to Test

Simply open any `index.html` file in your browser:

```bash
# From the project root
open modules/html_css/module_00/ex00/solution/index.html

# Or use VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```
