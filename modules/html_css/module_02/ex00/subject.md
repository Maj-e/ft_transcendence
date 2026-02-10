# Exercise 00 — Structure the Landing Page

## Quest: Blueprint of the Castle Gates

Create the HTML structure for a medieval-themed landing page, similar to the
project's `frontend/src/pages/Landing/Landing.tsx`.

## Instructions

1. Create a landing page with this semantic structure:
   - `<header>` with a `<nav>` containing 3 links: Home, Game, About
   - `<main>` with class `landing-container`:
     - `<section class="hero">`:
       - `<h1>` with game title: `"42RPG"`
       - `<p class="subtitle">`: `"ft_transcendence"`
       - `<p class="tagline">`: `"Enter the realm. Choose your class. Fight for glory."`
       - `<div class="action-buttons">` with two `<button>` elements:
         - `"Enter the Arena"` with class `btn-enter`
         - `"View Quests"` with class `btn-secondary`
     - `<section class="features">` with 3 `<article class="feature-card">`:
       - Card 1: "⚔️ Turn-Based Combat" — description of the battle system
       - Card 2: "🏰 5 Character Classes" — description of classes
       - Card 3: "🎲 Tactical Depth" — description of strategy elements
   - `<footer>` with `<p>`: `"© 2026 42RPG — Built with React, Three.js & TypeScript"`

## Project Reference

Compare with `Landing.tsx`:
```tsx
<div className="landing-container">
  <div className="landing-content">
    <h1>42RPG</h1>
    <p className="subtitle">ft_transcendence</p>
    <div className="action-buttons">
      <LoginButton />
    </div>
  </div>
</div>
```

## Files to Submit

```
ex00/
├── index.html
└── style.css
```
