# Self Info

A personal, **read-only** info page: sections, notes, money, plans, to-dos and a weekly timetable.
React + Tailwind, no backend, no database, nothing saved in the browser.

- Live site: https://chitranshibendale.github.io/self-info/ (redeploys on every push to `main`)
- Run locally: `npm install` then `npm run dev`

## Adding or changing content

Everything shown on the site comes from [`src/data.js`](src/data.js). The site has no buttons to add or
edit anything — change `data.js`, commit, and push.

Each entry has `id`, `sectionId`, `type`, `title`, and optionally `pinned`, `tags`, `body`
(one point per line). Extra fields by type:

| type        | extra fields                                                                 |
|-------------|------------------------------------------------------------------------------|
| `note`      | `steps: true` shows body lines as numbered steps                             |
| `money`     | `person`, `direction` (`owedToMe` / `iOwe`), `total` or `breakdown: [{ label, amount }]`, `payments: [{ date, amount }]` |
| `plan`      | `when`, `status` (`planned` / `active` / `done`), `amount`                    |
| `checklist` | `items: [{ id, text, done }]` — order = priority                              |
| `timetable` | `slots: [{ id, start: 'HH:MM', end: 'HH:MM', days: { Mon: '…', … } }]`; use `label` instead of `start`/`end` for a row without times; `selfCare: [{ day, text }]` shows below the grid |
| `mealplan` | One day at a time with Previous/Next. `days: [{ key, iso, date, short, focus, meals: [{ label, time, items: [{ item, nutrients, protein, kcal, fibre, ref?, parts? }] }] }]`; `targets: { kcal, protein, fibre }` as `[min, max]`; `notes` list |
| `care`      | `items: [{ name, every: { months \| weeks \| days }, history: ['YYYY-MM-DD', …] }]` |
| `dates`     | `dates: [{ from: 'YYYY-MM-DD', to?: 'YYYY-MM-DD', reminder?: { date, text } }]` |

Sections: `{ id, name, emoji, color }` with `color` one of `rose`, `amber`, `emerald`, `sky`, `violet`, `stone`.
