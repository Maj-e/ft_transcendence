# Exercise 02 — Hover Effects, Transitions & Animations

## Quest: The Enchanted Interface

Add magical hover effects, smooth transitions, and CSS keyframe animations to
bring the landing page to life.

## Instructions

Starting from the ex01 solution, add these effects to `style.css`:

1. **Button hover** (like Landing.css `.btn-enter:hover`):
   ```css
   .btn-play {
       transition: all 0.3s ease;
   }
   .btn-play:hover {
       background: white;
       color: black;
       box-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
   }
   ```

2. **Nav link hover**: underline effect using `border-bottom`, `transition: border-color 0.3s`

3. **Feature card hover**:
   - `transform: translateY(-6px)` (lift up)
   - `border-color: #d4a574`
   - `box-shadow: 0 8px 24px rgba(212, 165, 116, 0.15)`
   - `transition: all 0.3s ease`

4. **Class preview hover**:
   - `.class-icon` scales up: `transform: scale(1.2)`
   - Border color changes to gold

5. **Keyframe animation** for the hero title:
   ```css
   @keyframes glow {
       0%, 100% { text-shadow: 0 0 10px #fff; }
       50% { text-shadow: 0 0 20px #fff, 0 0 40px #d4a574; }
   }
   .hero-title { animation: glow 3s ease-in-out infinite; }
   ```

6. **Fade-in animation** for feature cards:
   ```css
   @keyframes fadeInUp {
       from { opacity: 0; transform: translateY(20px); }
       to { opacity: 1; transform: translateY(0); }
   }
   .feature-card { animation: fadeInUp 0.6s ease forwards; }
   ```
   Add `animation-delay` of 0.1s, 0.2s, 0.3s for each card using `:nth-child()`

## Project Reference

From `Landing.css`:
```css
.btn-enter {
    transition: all 0.3s ease;
}
.btn-enter:hover {
    background: white;
    color: black;
    box-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
}
```
`PanelPlayer.tsx` uses `transition: 'width 0.4s ease'` for the HP bar fill animation.

## Files to Submit

```
ex02/
├── index.html
└── style.css
```
