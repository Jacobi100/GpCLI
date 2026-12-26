# Gradepoint

A GPA and CGPA calculator that works with any university's grading scale. It runs entirely in the browser: no account, no server, and no grades leave the device.

## Run it

Needs Node.js 22.12 or later.

```bash
npm install
npm run dev      # http://localhost:3000
```

Other commands: `npm test`, `npm run lint`, `npm run build`, then `npm start` for the production build.

## How it is organised

| Folder | What it holds |
|---|---|
| `src/lib/calculations` | Averages, repeat rules, CGPA and what-if maths. No UI code. |
| `src/lib/grading` | Preset scales and grade conversion |
| `src/lib/validation` | Checks for courses, scales and pasted lists |
| `src/lib/storage` | App state, undo and saving to LocalStorage |
| `src/components` | Interface, grouped by page |
| `src/app` | Routes: `/`, `/calculator`, `/results`, `/simulator` |

## How results are calculated

- GPA is quality points (units × grade point) divided by units. CGPA pools every semester's courses; it never averages semester GPAs.
- Sums use whole numbers, so rounding is exact. Halves round up by default.
- Not counted: withdrawn, incomplete and excluded courses, courses with no credit units, and transfer credits unless switched on.
- A semester's own GPA uses its courses as taken. The repeat rule (every, latest or best attempt) applies across the whole record and changes the CGPA.
- Percentage boundaries start blank on purpose, because they differ between universities.

To add a preset scale, add an entry to `src/lib/grading/presets.ts`.
