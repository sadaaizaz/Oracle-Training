# Pennywise

A responsive income and expense tracker for students, built with plain HTML, CSS and JavaScript. Add, edit, delete, search and filter transactions; totals update instantly and data persists between sessions.

## Features
- Add transactions (description, amount, type, category, date) with inline validation
- Balance, income and expense totals (calculated with `reduce`, never stored)
- Edit using the same form, delete with confirmation, search, All/Income/Expenses filters
- Income and expenses are distinct by colour, a `+`/`−` sign and a text badge
- Live balance trajectory, category spending donut, and monthly income/expense chart from real transactions
- Savings-retention and monthly budget progress, with an optional custom spending limit
- Animated totals, chart entrances, transaction feedback, and reduced-motion support
- Friendly empty states, CSV export, and a remembered light/dark theme (follows the system on first visit)

## Tech stack
HTML5, CSS3 (Grid, Flexbox, custom properties), and vanilla JavaScript (ES6+). No frameworks or libraries. Space Grotesk, Plus Jakarta Sans, and JetBrains Mono load from Google Fonts with system fallbacks.

## Folder structure
```
pennywise/
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
└── assets/screenshots/
```

## Run locally
Open `index.html` in a browser, or serve the folder: `python3 -m http.server 8000` and visit http://localhost:8000.

## How localStorage is used
- Transactions are saved as a JSON array under `pennywise.transactions.v1`; the theme under `pennywise.theme`; and the optional monthly limit under `pennywise.budget.v1`.
- The array is the single source of truth; totals are recalculated on every render.
- Amounts are rounded to 2 decimals and summed in paise (integers) to avoid floating-point errors.
- Malformed JSON, invalid records, unavailable storage and quota errors are caught and do not crash the app.

## Accessibility and responsive notes
- Semantic landmarks, one `h1`, a `<label>` for every input, explicit button types
- Errors are linked with `aria-describedby` and `aria-invalid`; a live region announces add, edit, delete and export
- Visible `:focus-visible` outlines, touch-friendly form controls, and `prefers-reduced-motion` support
- Responsive dashboard layouts, tested without horizontal overflow at 320, 375, 768, 1024, and 1440px

## Known limitations
- Data lives in one browser on one device; no sync or import
- Currency is fixed to INR
- Manual testing in additional browsers and physical devices is still recommended.

## AI assistance disclosure
AI tools assisted with planning, design exploration, implementation and debugging. The author reviewed and tested the project and is responsible for understanding the submitted code.

## Deploy to GitHub Pages
1. Push the project to a GitHub repository.
2. Open Settings → Pages.
3. Under "Build and deployment", choose "Deploy from a branch", select `main` and `/ (root)`, then save.
4. Visit `https://<username>.github.io/<repo>/` after a minute.
