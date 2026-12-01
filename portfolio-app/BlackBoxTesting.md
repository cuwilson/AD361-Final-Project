# Black-Box Testing

**Assigned to:** Copper  
**Scope:** Task Manager on the Home page, including task creation, completion, persistence, input handling, and usability.  
**Tools:** Manual browser testing and browser DevTools.

## Environment

| Item | Value |
|---|---|
| Operating system | Windows |
| Browser | Google Chrome |
| Node / npm versions | v24.14.0 / v11.9.0 |
| Test date | November 30, 2026 |
| Application URL | Vite local development URL (normally `http://localhost:5173/`) |

## How to run the tests

### 1. Prepare the testing environment

From the repository root, run:

```cmd
cd portfolio-app
npm install
npm run dev
```

- `cd portfolio-app` opens the application directory. Skip this command if already there.
- `npm install` installs the project dependencies.
- `npm run dev` starts the Vite development server. Leave this terminal running while testing.

Open the local URL printed by Vite in your browser. Navigate to the Home page and locate the **Tasks** section. JSON Server is not needed for these Task Manager tests.

### 2. Record environment information

In a separate terminal opened in `portfolio-app`, run:

```cmd
node -v
npm -v
git rev-parse HEAD
```

These commands display the Node.js version, npm version, and Git commit identifier. Record the actual browser version from the browser's About page. Note any uncommitted changes to the tested application.

### 3. Reset the test data

Use a dedicated test browser profile or local test data, since the following commands delete saved tasks for the current application origin.

Open Chrome DevTools with `F12` or `Ctrl+Shift+I`, select **Console**, and run:

```javascript
localStorage.removeItem('tasks');
location.reload();
```

The first command removes the saved task list. The second reloads the application so Task Manager initializes without the previous tasks. Do not use this reset between steps that intentionally test persistence.

Reset before a new independent test session. In this execution, related scenarios reused the existing task list as specified in the steps below. Reset after TM-14 to remove malformed test data.

### 4. Execute the manual test cases

Follow the steps in the test case table below. Compare observable behavior against the expected result and record the actual result and status.

For TM-09, use a title consisting of the letter `A` repeated 500 times. To generate the input in Chrome DevTools Console, run:

```javascript
copy('A'.repeat(500));
```

This copies a 500-character string to the clipboard. Paste it into the New Task field.

For TM-14, use the following commands in the browser Console:

```javascript
localStorage.setItem('tasks', '{bad');
location.reload();
```

This creates malformed saved test data and reloads the application to evaluate recovery. Record whether Task Manager remains usable and whether errors are displayed. After collecting evidence, use the reset commands in Step 3 to restore a clean testing environment.

For TM-17, open DevTools and press `Ctrl+Shift+M` to toggle the device toolbar. Select Responsive mode and test viewport widths of 375, 768, and 1280 pixels.

### 5. Record and preserve results

- Pass: observed behavior matches the documented expected result.
- Fail: observed behavior differs from the documented expected result.
- Blocked: a prerequisite prevents execution; record why.
- Not run: the test has not been executed.
- Observation: exploratory behavior without an agreed expected outcome (TM-15).


## Test design

The primary black-box techniques are equivalence partitioning and state transition testing. Exploratory testing evaluates additional behavior, persistence, and usability. Expected results are based on the test plan and observable application requirements, not the implementation of the source code.

### Equivalence partitioning

| Classification | Partition | Range or condition | Representative input | Expected result | Related test |
|---|---|---|---|---|---|
| Task input | Valid, non-empty title | Ordinary non-empty text | `Buy milk` | Task is added | TM-02 |
| Task input | Invalid, empty title | No characters | Empty string | No task is added | TM-07 |
| Task input | Invalid, whitespace-only title | Whitespace with no visible text | Three spaces | No task is added | TM-08 |
| Task input | Valid, special characters | Non-empty text containing symbols or HTML-like characters | `<b>test</b>` | Input is displayed as literal text | TM-10 |
| Task title duplication | Valid, unique title | Title not already in task list | `Buy milk`, `Wash dishes`, `Take out trash` | Each task is added | TM-03 |
| Task title duplication | Valid, duplicate title | Title already present | `Feed cats` twice | Both entries are added and independently manageable | TM-11 |

The 500-character title is an exploratory long-input test, not boundary value analysis, because no maximum title length is specified in the test plan.

### State transition testing

| Current state | Action | Expected state | Related test |
|---|---|---|---|
| No task | Add valid task | Not Done | TM-02 |
| No task | Add empty or whitespace-only task | No task | TM-07, TM-08 |
| Not Done | Toggle | Done | TM-04 |
| Done | Toggle | Not Done | TM-05 |
| Not Done | Reload application | Not Done | TM-12, TM-13 |
| Done | Reload application | Done | TM-12, TM-13 |

TM-06 verifies that a state transition affects only the selected task. Persistence tests verify that the task states survive a reload or reopening the application.

## Test execution

| ID | Technique / scenario | Steps and inputs | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TM-01 | Initial state | Reset saved tasks; load Home; locate Tasks. | Task list is empty. | Task list was empty after clearing saved tasks and reloading. | Pass |
| TM-02 | Equivalence partitioning / state transition | Enter `Buy milk`; click Add. | Task appears as Not Done and input clears. | Buy milk appeared as Not Done and the input cleared. | Pass |
| TM-03 | Equivalence partitioning | Keep Buy milk from TM-02; add `Wash dishes` and `Take out trash` separately. | All three tasks appear. | All three tasks appeared in order, with Not Done statuses and individual Toggle buttons. Input cleared after each addition. | Pass |
| TM-04 | State transition | Keep the three tasks; click Toggle on Buy milk. | Status changes from Not Done to Done. | Buy milk changed to Done and visually indicated completion. | Pass |
| TM-05 | State transition | Click Toggle again on the completed Buy milk task. | Status returns to Not Done. | Clicking Toggle again returned Buy milk to Not Done. | Pass |
| TM-06 | State transition | With all three tasks Not Done, toggle Wash dishes only. | Only the second task changes to Done. | Only Wash dishes changed to Done; the other two tasks remained Not Done and order was unchanged. | Pass |
| TM-07 | Equivalence partitioning / state transition | Leave New Task empty; click Add. | No task is added. | Clicking Add with an empty input created a task with no title. | Fail |
| TM-08 | Equivalence partitioning / state transition | Enter three spaces; click Add. | No task is added. | Entering three spaces and clicking Add created another task with no visible title. | Fail |
| TM-09 | Exploratory / long input | Paste a 500-character title; click Add; inspect the entry, status and Toggle button; try toggling. | Task is displayed without making the interface unusable. | The 500-character title was added without breaking the layout; status and Toggle remained visible and functional. | Pass |
| TM-10 | Equivalence partitioning | Add `<b>test</b>` and `"quotes" & symbols !@#$%^*` separately. | Both titles are displayed as literal text rather than interpreted as HTML. | Both titles displayed literally, including HTML tags and symbols. Both tasks were added and remained functional. | Pass |
| TM-11 | Equivalence partitioning | Add `Feed cats` twice; toggle the first entry and observe both. | Both tasks appear and each can be toggled independently. | Both Feed cats entries appeared and could be managed independently; toggling the first did not affect the second or other tasks. | Pass |
| TM-12 | State transition / persistence | Keep the existing tasks with mixed statuses; note their state and refresh without clearing data. | Both tasks remain and each retains its previous status. | All existing tasks, titles, order and completion statuses persisted after refresh; Toggle remained functional. | Pass |
| TM-13 | State transition / persistence | Keep the existing tasks; close the tab and reopen the same URL in Chrome without stopping Vite. | Both tasks and their previous statuses persist. | All existing tasks, titles, order and completion statuses persisted after closing and reopening the tab; Task Manager remained usable. | Pass |
| TM-14 | Exploratory / robustness | Set `tasks` to `{bad` in the browser Console; reload; observe Task Manager and console errors. | Application handles invalid saved data without crashing. | Task Manager failed to render. Console reported an uncaught SyntaxError during JSON parsing. | Fail |
| TM-15 | Exploratory / keyboard submission | After removing corrupted test data, enter `Water plants`; press Enter; then click Add if no task is created. | Observe and document whether Enter adds the task; no pass/fail expectation has been established. | Pressing Enter did not add a task; clicking Add successfully created it. | Observation |
| TM-16 | Exploratory / rapid input | Add `Rapid Task 1` through `Rapid Task 5` as quickly as possible manually; toggle Rapid Task 3. | Each valid task is created as an independent entry. | All five tasks appeared in order without unintended duplicates or missing entries; only Rapid Task 3 changed to Done. | Pass |
| TM-17 | Exploratory / responsive behavior | Add tasks; inspect the layout at 375, 768 and 1280 px; check input, Add and Toggle at each width. | Task Manager remains usable at each tested width. | At 375, 768 and 1280 px, Task Manager remained readable and usable; adding and toggling tasks worked. No obstructive layout issues observed. | Pass |
| TM-18 | Exploratory / keyboard accessibility | Use Tab to reach New Task; enter `Keyboard Test`; Tab to Add and press Space; navigate to Toggle and press Space. | Input and buttons are keyboard accessible and functional. | Input, Add and Toggle were keyboard accessible; task creation and completion worked using the keyboard alone, with visible focus. | Pass |


## Execution summary

| Metric | Result |
|---|---|
| Planned scenarios | 18 |
| Scenarios with expected pass/fail outcomes | 17 |
| Observation-only scenarios | 1 |
| Executed | 18 |
| Passed | 14 |
| Failed | 3 |
| Blocked | 0 |
| Observations recorded | 1 |
| Pass rate | 82.35% (14 of 17 assessed scenarios) |

Calculate the pass rate using passed / (passed + failed). 

## Exploratory testing notes and evidence

| Test ID | Browser / viewport | Observation or failure evidence | Screenshot or log reference |
|---|---|---|---|
| TM-07 | Chrome | Empty task created | ![Screenshot]() |
| TM-08 | Chrome | Whitespace-only task created | Manual observation |
| TM-14 | Chrome | `Uncaught SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)`; React reports an error in TaskManager | Chrome Console screenshot provided by tester |
| TM-15 | Chrome | Enter does not submit; Add works | Observation only; no submission requirement |
| TM-16 | Chrome | Five tasks added as quickly as possible manually | No simultaneous or precisely timed additions tested |
| TM-17 | Chrome / 375, 768, 1280 px | All expected results passed at each simulated width | Browser simulation, not physical device testing |

## Defect handoff

Send confirmed failures and supporting evidence to Cole for initial defect reporting. Link findings to existing GitHub issues where they represent the same underlying problem. Do not count separate failing inputs as separate defects automatically.

| Test ID(s) | Finding | GitHub issue | Current status |
|---|---|---|---|
| TM-07, TM-08 | Empty and whitespace-only tasks are accepted; also reproduced by TW-04 | Existing empty-task issue; number not recorded | Confirmed during testing; correction status not verified |
| TM-14 | Malformed saved JSON prevents Task Manager from rendering; also reproduced by TW-10 | Issue number not recorded | Confirmed during testing; correction status not verified |

Previously recorded white-box results are separate evidence and are not used to mark these manual tests as passed or failed. If application code changes and additional testing is performed, record the tested commit, actual results, and any remaining defects in a separate run rather than replacing the original results.

## Quality assessment

All 18 planned scenarios were executed. Of the 17 scenarios with defined expectations, 14 passed and three failed (82.35% pass rate). Both primary testing techniques were applied. Normal task creation, completion toggling, duplicate titles, persistence, special characters, long titles, simulated responsive layouts, and keyboard operation met the tested expectations. Input validation and recovery from malformed saved data did not meet expectations. The three failures represent two distinct confirmed defects. Enter-key submission is a usability observation rather than a defect because no requirement was established. The assessment applies to the tested Task Manager in Chrome only. Rapid creation was limited to manual interaction.

## AI transparency

AI assisted with preparing the test design tables, manual test procedures, and documentation using the project's test plan. Actual results came from manual execution.
