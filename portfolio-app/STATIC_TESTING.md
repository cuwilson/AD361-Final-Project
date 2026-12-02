# Static Testing Report: 

Static testing means checking code without running the app. For this report I did two kinds:

- **Manual testing:** I read the code myself and checked it with a list of questions.
- **Automated testing:** I ran tools (ESLint and TypeScript) that check the code for me.

The file I picked for the manual review is `src/components/Counter.tsx`. It is shown on the Home page.

## 2. Manual Review of `Counter.tsx`

### What the file does
The component keeps a number called `count` using `useState(0)`. It shows the number in a heading and has five buttons:

| Button | Function | What it does |
|---|---|---|
| Increment | `increment` | Adds 1 |
| Increment Twice | `incrementTwice` | Tries to add 2 |
| Increment with Delay | `incrementDelay` | Adds 1 after 2 seconds |
| Correct Increment Twice | `incrementTwiceCorrectly` | Adds 2 the right way |
| Reset | `reset` | Sets the count back to 0 |

### My checklist

| # | Question | Answer | Result |
|---|---|---|---|
| 1 | Does the file import everything it uses? | Yes. It imports `useState`, `App.css`, and `Counter.css`. | Pass |
| 2 | Is there any unused code or variable? | No. All five functions are used by a button. | Pass |
| 3 | Do updates that depend on the old count use the "previous value" form? | `increment` and `incrementTwice` do not. Only `incrementTwiceCorrectly` does. | Finding 1 |
| 4 | Does `incrementDelay` use the newest count? | No. It uses the `count` from when the button was clicked. | Finding 2 |
| 5 | Is the timer cleaned up if the component goes away? | No. The `setTimeout` is never saved or cleared. | Finding 3 |
| 6 | Are the function names clear? | Mostly. `incrementTwice` is a confusing name because it only adds 1. | Finding 4 |
| 7 | Is the code style the same everywhere? | No. Some lines have semicolons and some do not, and the indentation of the buttons is uneven. | Finding 5 |
| 8 | Can a screen reader tell the count changed? | There is no `aria-live` on the heading. | Finding 6 |
| 9 | Does the `warning-btn` class exist in the CSS? | Yes. It is in `App.css` (line 153) and tilts the button. | Pass |
| 10 | Are the CSS files needed? | Yes. `App.css` has the shared button styles and `Counter.css` has the layout. | Pass |
| 11 | Does the file have a default export? | Yes, `export default Counter`. `Home.tsx` imports it correctly. | Pass |
| 12 | Are there any hard-coded secrets or risky code? | No. | Pass |

## 3. Automated Static Analysis

I ran these commands in the `portfolio-app` folder.

### Tool 1: TypeScript (`npx tsc -b --force`)
- **Result:** No errors. The command finished with exit code 0.
- **What it means:** All the types in the project, including `Counter.tsx`, are fine.

### Tool 2: ESLint on the Counter file (`npx eslint src/components/Counter.tsx`)
- **Result:** No errors and no warnings. Exit code 0.
- **What it means:** `Counter.tsx` follows all the ESLint rules in the project, including the React Hooks rules.

### Tool 3: ESLint on the whole project (`npm run lint`)
- **Result:** 5 problems total (2 errors and 3 warnings). **None of them are in `Counter.tsx`.**

| File | Line | Type | Problem |
|---|---|---|---|
| `PollDashboard.tsx` | 101 | Warning | `useEffect` is missing dependencies (`chartColors` values and `votes`) |
| `PollDashboard.tsx` | 129 | Warning | `useEffect` is missing dependencies (`chartColors` values) |
| `ThemeContext.tsx` | 9 | Error | Fast refresh only works when a file only exports components |
| `UserContext.tsx` | 15 | Error | Fast refresh only works when a file only exports components |
| `UserRegistrationForm.tsx` | 23 | Warning | React Hook Form's `watch()` can't be memoized safely (React Compiler skips this component) |

### Important note about the tools
ESLint and TypeScript did not find the stale-count problems in the counter. The code is valid, so the tools think it is fine. The problem is in the logic which I have done a similar proejct before so I was sort of prepared for it.

## 4. Findings and Recommended Corrections

| # | Finding | Where | Severity | Recommended correction |
|---|---|---|---|---|
| 1 | `incrementTwice` calls `setCount(count + 1)` two times. Both calls use the same `count`, so the count only goes up by 1 instead of 2. | `Counter.tsx`, `incrementTwice` | Medium (low if it is a teaching demo) | Use `setCount(prev => prev + 1)` both times. This is already done in `incrementTwiceCorrectly`. If the bad version is kept on purpose, add a comment that says so. |
| 2 | `incrementDelay` uses the `count` from the moment of the click. If I click Increment while waiting, one update is lost. | `Counter.tsx`, `incrementDelay` | Medium | Change it to `setCount(prev => prev + 1)` inside the timeout. |
| 3 | The `setTimeout` is not cleared when the component is removed, so it could try to update state after unmount. | `Counter.tsx`, `incrementDelay` | Low | Save the timer id in a `useRef` and clear it in a `useEffect` cleanup. |
| 4 | `incrementTwice` is a confusing name since it does not really add 2. | `Counter.tsx` | Low | Rename it (for example `incrementTwiceBroken`) or add a comment. |
| 5 | Style is not consistent (missing semicolons, uneven indentation). | `Counter.tsx` | Low | Add a formatter like Prettier and use the same style in the whole file. |
| 6 | The count has no `aria-live` attribute, so screen readers may not announce changes. | `Counter.tsx`, `<h1>` | Low | Add `aria-live="polite"` to the heading or a nearby element. |
| 7 | Two lint errors about fast refresh in `ThemeContext.tsx` and `UserContext.tsx`. | Other files | Low | Move the context objects into their own files so the component files only export components. |
| 8 | Three lint warnings about hook dependencies and `watch()`. | `PollDashboard.tsx`, `UserRegistrationForm.tsx` | Low | Add the missing dependencies (or explain why not), and use `useWatch` instead of `watch()`. |

Findings 7 and 8 are outside the Counter file, but I included them because `npm run lint` reports them.

## 5. Final Status of the Application

| Item | Status |
|---|---|
| TypeScript check | **Pass** (0 errors) |
| ESLint on `Counter.tsx` | **Pass** (0 errors, 0 warnings) |
| ESLint on the whole project | **Fail** (2 errors, 3 warnings, none in Counter) |
| Manual review of `Counter.tsx` | **Pass with findings** (6 findings, none of them crash the app) |
| Corrections made | **None yet.** I did not change any code. These are recommendations only. |

**Overall:** The app compiles and the Counter file passes both tools, so there is nothing that blocks it from running. It is not fully clean yet because of the two lint errors in other files and the logic problems in Counter. I would call the Counter component **"acceptable, with recommended fixes"**. After the corrections above are made, I would rerun `npm run lint` and `npx tsc -b`, and then write unit tests (see `TestPlan.md`) to prove that the fixed buttons add the correct amount.

Formating for clarity was done by AI to make the document easier to follow and see the information.