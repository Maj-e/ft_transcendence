# Module 00 — HTML Basics

## Objective

Learn the fundamental building blocks of HTML. By the end of this module you will
be able to create well-structured web pages with headings, paragraphs, lists, links,
images, forms, and semantic elements.

## Project Context

In **ft_transcendence**, `frontend/index.html` is the single entry point:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ft_transcendence</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Every React component ultimately renders HTML elements (`<div>`, `<h1>`, `<p>`, `<button>`).
Understanding HTML is essential even when using React.

## Exercises

| Exercise | Topic                          | Key Tags                              |
| -------- | ------------------------------ | ------------------------------------- |
| `ex00`   | First HTML Page                | `<!DOCTYPE>`, `<html>`, `<head>`, `<body>`, `<h1>`, `<p>` |
| `ex01`   | Lists, Links & Images          | `<ul>`, `<ol>`, `<li>`, `<a>`, `<img>` |
| `ex02`   | Forms                          | `<form>`, `<input>`, `<button>`, `<label>`, `<select>` |
| `ex03`   | Semantic HTML                  | `<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`, `<article>` |
