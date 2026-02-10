# Exercise 02 — Forms

## Quest: The Character Creation Form

Build an HTML form for creating a new RPG character — just like the character
selection screen in the ft_transcendence game.

## Instructions

1. Valid HTML5 document. Title: `"42RPG — Character Creation"`
2. Add an `<h1>`: `"Create Your Character"`
3. Create a `<form>` with:
   - **Name field**: `<label>` + `<input type="text">` with `placeholder="Enter hero name"`
     and `required` attribute
   - **Class selection**: `<label>` + `<select>` with options:
     - Fighter, Ranger, Mage, Rogue, Barbarian
   - **Level**: `<label>` + `<input type="number">` with `min="1"` and `max="20"` and `value="1"`
   - **Bio**: `<label>` + `<textarea>` with `rows="4"` and `placeholder="Describe your hero..."`
   - **Checkbox**: `<label>` wrapping `<input type="checkbox">` with text
     `"I accept the Guild Code of Honor"`
   - **Submit button**: `<button type="submit">Join the Guild</button>`
4. Each `<label>` should use the `for` attribute matching the input's `id`

## Project Reference

In ft_transcendence, `ClassSelect.tsx` renders a class selection UI.
The `<form>`, `<input>`, and `<button>` tags are the HTML foundation
that React's JSX renders under the hood.

## Expected Output

A form with labeled inputs for name, class dropdown, level number, bio textarea,
a checkbox, and a submit button.

## Files to Submit

```
ex02/
└── index.html
```
