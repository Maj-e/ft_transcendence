# Exercise 03 — Semantic HTML

## Quest: The Tavern's Main Page

Build a complete page using **semantic HTML** elements. Semantic tags tell browsers
and screen readers the *meaning* of content, not just how it looks.

## Instructions

1. Valid HTML5 document. Title: `"42RPG — The Rusty Goblet Tavern"`
2. Structure the page with these semantic elements:
   - **`<header>`** containing:
     - `<h1>` with tavern name: `"The Rusty Goblet"`
     - `<nav>` with a `<ul>` of links: Home, Menu, Quests, Contact
       (use `href="#menu"`, `href="#quests"`, etc.)
   - **`<main>`** containing:
     - **`<section id="menu">`** with `<h2>` "Tavern Menu" and an `<article>` for
       each item (at least 3 food/drink items, each with `<h3>` name and `<p>` description)
     - **`<section id="quests">`** with `<h2>` "Available Quests" and an `<article>` for
       each quest (at least 2 quests, each with `<h3>` and `<p>`)
     - **`<aside>`** with `<h2>` "Today's Special" and a `<p>` announcement
   - **`<footer>`** with:
     - A `<p>` copyright notice: `"© 2026 The Rusty Goblet — All rights reserved."`

## Project Reference

React components like `Landing.tsx` render semantic-like structures:
`<div className="landing-container">` could be a `<main>`,
`<div className="landing-content">` could be a `<section>`.
Using proper semantic HTML improves accessibility and SEO.

## Expected Output

A well-structured page with a navigation header, main content with menu and quest
sections, a sidebar, and a footer.

## Files to Submit

```
ex03/
└── index.html
```
