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

---

## Defect Report: DEF-002

### 1. Defect ID and Title

| Field | Value |
|---|---|
| **Defect ID** | DEF-002 |
| **Title** | Task Manager lets the user add an empty task |
| **Component** | Task Manager (`src/components/TaskManager.tsx`) |
| **Found by** | Me, while reading the code for the black box tests |
| **Date found** | Fall 2026, during the test planning step |

### 2. Related Test or Review

- **Black box tests:** TM-07 (click Add with an empty text box) and TM-08 (type only spaces and click Add) in `TestPlan.md`.
- **Also related:** TM-12 and TM-13 (saving tasks), because a blank task also gets saved in `localStorage` and comes back after a reload.
- **Risk table:** `TestPlan.md` says Task Manager has no written rules for empty input, so I had to decide the expected result first. I decided that an empty task should not be allowed.
- **Automated tools:** ESLint and TypeScript don't check for this kind of problem, since the code is valid. I have not run the app in a browser yet to confirm it.

### 3. Environment

| Item | Details |
|---|---|
| Computer | Mac (macOS) |
| Node.js | v24.21.0 |
| npm | 11.19.0 |
| App | portfolio-app (React 19, TypeScript, Vite) |
| How it runs | `npm run dev` |
| Page | Home page |
| Browser | Any browser should show this because it is a logic problem. Chrome is the one I plan to use first. |
| Starting data | `localStorage` cleared so the task list starts empty |

### 4. Steps to Reproduce and Code Location

**Code location:** `src/components/TaskManager.tsx`, the `addTask` function (line 20):

```tsx
function addTask() {
    const newTask = { id: Date.now(), title: taskInput, completed: false }
    setTasks((prevTasks) => [...prevTasks, newTask])
    setNewTask("")
}
```

**Why it happens:** `addTask` never checks what is in `taskInput`. It makes a new task from whatever is in the box, even if the box is empty or only has spaces. The Add button (line 54) doesn't have a `disabled` setting either.

**Steps to reproduce:**
1. Run `npm run dev` and open the Home page.
2. Clear `localStorage` (DevTools, Application tab) and reload, so the Tasks list is empty.
3. Leave the "New Task" box empty.
4. Click **Add**.
5. Look at the list. Click Add two more times.
6. Reload the page.

**Second version (TM-08):** Type three spaces in the box and click Add.

### 5. Expected and Actual Results

| | Result |
|---|---|
| **Expected** | Nothing is added when the box is empty or has only spaces, so the list stays empty. It would be even better if the user saw a short message like "Please type a task" or the Add button was turned off. |
| **Actual** | A blank task is added to the list. It has no text, but it still shows "Not Done" and a Toggle button. Each extra click adds another blank task. After a reload the blank tasks are still there because they were saved in `localStorage`. |

**Why it matters:** The list fills up with rows that have no name, which looks broken and confuses the user. The user can toggle the blank tasks, but there is no text to tell them apart.

**Not affected:** Adding a normal task with text works fine.

### 6. Severity and Priority

| Field | Rating | Why |
|---|---|---|
| **Severity** | Medium | The app doesn't crash and no real data is lost, but a main feature (adding tasks) accepts bad input and saves it. A user can avoid it by not clicking Add on an empty box, but there is no delete button to remove blank tasks once they are in. |
| **Priority** | Medium | It is easy to do by accident and the fix is only a few lines. |

### 7. Status

| Field | Value |
|---|---|
| **Current status** | **Open** (found and reported, not fixed yet) |
| **Owner** | Me (the developer and the tester) |
| **Fix made** | None yet |

### Recommended Fix

Check the text before adding the task, and ignore spaces at the start and end:

```tsx
function addTask() {
    const title = taskInput.trim()
    if (title === "") {
        return
    }
    const newTask = { id: Date.now(), title: title, completed: false }
    setTasks((prevTasks) => [...prevTasks, newTask])
    setNewTask("")
}
```

**Optional improvements:**
- Turn the Add button off while the box is empty: `<button onClick={addTask} disabled={taskInput.trim() === ""}>Add</button>`. The CSS already has a style for disabled buttons.
- Show a small message when someone tries to add an empty task.

**Side effect to know about:** Blank tasks that were already saved in `localStorage` will not go away with this fix. They would need to be cleared by hand, or the app could filter out tasks with empty titles when it loads them.

### How I Will Verify the Fix

1. Make the change above.
2. Repeat the steps in section 4. The list should stay empty, no matter how many times I click Add.
3. Repeat TM-08 with spaces only. Nothing should be added.
4. Add a normal task like "Buy milk". It should still work and the text box should clear.
5. Try " Buy milk " with spaces around it. It should be added as "Buy milk".
6. Run TM-01 to TM-18 again to make sure nothing else broke, including saving after a reload.
7. Run `npm run lint` and `npx tsc -b` again.
8. If everything passes, change the status to **Fixed**, then **Closed**.

AI was used to reformat the information on this page for clarity and easier disection of the information.