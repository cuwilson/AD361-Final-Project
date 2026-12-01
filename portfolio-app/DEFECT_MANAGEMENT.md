# Defect Management Report

## Defect Report: DEF-001

### 1. Defect ID and Title

| Field | Value |
|---|---|
| **Defect ID** | DEF-001 |
| **Title** | "Increment with Delay" uses an old count, so clicks can get lost |
| **Component** | Counter (`src/components/Counter.tsx`) |
| **Found by** | Me, during the static code review |
| **Date found** | Fall 2026, during the static testing step |

### 2. Related Test or Review

- **Static review:** `STATIC_TESTING.md`, Finding 2 (checklist question 4: "Does `incrementDelay` use the newest count?").
- **Planned white box test:** CW-09 in `TestPlan.md` (click Increment with Delay, click Increment, move the fake timers forward 2000 ms).
- **Also related:** CW-06, CW-07, and CW-08 test the delay itself, and CW-13 tests the timer when the component is removed.
- **Automated tools:** ESLint and TypeScript did **not** find this one. They reported no problems in `Counter.tsx`, so it was only caught by reading the code.

### 3. Environment

| Item | Details |
|---|---|
| Computer | Mac (macOS) |
| Node.js | v24.21.0 |
| npm | 11.19.0 |
| App | portfolio-app (React 19, TypeScript, Vite) |
| How it runs | `npm run dev` |
| Page | Home page |
| Browser | Any browser should show this because it is a React logic problem, not a browser problem. I have not run it in a browser yet. Chrome is the one I plan to use first. |

### 4. Steps to Reproduce and Code Location

**Code location:** `src/components/Counter.tsx`, the `incrementDelay` function (line 15):

```tsx
const incrementDelay = () => {
    setTimeout(() => {
        setCount(count + 1);
    }, 2000);
}
```

**Why it happens:** When the button is clicked, the function remembers the value of `count` at that moment. Two seconds later it sets the count to that old number plus 1. It ignores anything that changed in between. This is called a stale closure.

**Steps to reproduce:**
1. Run `npm run dev` and open the Home page.
2. Look at the Counter. It should say "Counter: 0". Click Reset if it doesn't.
3. Click **Increment with Delay** one time.
4. Right away (before 2 seconds pass), click **Increment** one time. The count shows 1.
5. Wait 2 seconds and watch the count.

### 5. Expected and Actual Results

| | Result |
|---|---|
| **Expected** | Two clicks happened (one delayed and one normal), so the count should end at **2**. |
| **Actual** | The count goes to 1 after the Increment click and then is set to 1 again after 2 seconds. It ends at **1**. One of the clicks is lost. |

**Not affected:** If I only click Increment with Delay once and don't touch anything else, it works fine (0 becomes 1 after 2 seconds).

### 6. Severity and Priority

| Field | Rating | Why |
|---|---|---|
| **Severity** | Medium | The feature gives the wrong number in a certain situation, but it doesn't crash the page or lose saved data. There is a way around it (wait for the delay to finish before clicking more). |
| **Priority** | Medium | It should get fixed, but it doesn't block anything. The fix is small. |

**Note:** This button might be on purpose as a teaching example of the stale state problem, because the project also has a "Correct Increment Twice" button that does it the right way. If it is a demo, the defect could be changed to "Known behavior" or the code could get a comment explaining it. I'm reporting it anyway because if a normal user saw this they would think it is broken.

### 7. Status

| Field | Value |
|---|---|
| **Current status** | **Open** (found and reported, not fixed yet) |
| **Owner** | Me (the developer and the tester) |
| **Fix made** | None yet |

### Recommended Fix

Change `setCount(count + 1)` to use the previous value, so the timer always adds to the newest count:

```tsx
const incrementDelay = () => {
    setTimeout(() => {
        setCount(prevCount => prevCount + 1);
    }, 2000);
}
```

This is the same trick that `incrementTwiceCorrectly` already uses.

### How I Will Verify the Fix

1. Make the change above.
2. Repeat the steps in section 4. The count should end at **2**.
3. Run the white box test CW-09 and change its expected value from 1 to 2.
4. Run the other Counter tests (CW-01 to CW-13) to make sure nothing else broke.
5. Run `npm run lint` and `npx tsc -b` again.
6. If everything passes, change the status to **Fixed**, then **Closed**.

