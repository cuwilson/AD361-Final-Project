# White-Box Testing

**Assigned to:** Copper  
**Scope:** Counter.tsx, TaskManager.tsx, useLocalStorage.ts  
**Tools:** Vitest, React Testing Library, user-event, jsdom, fake timers, V8 coverage

## Environment

| Item | Value |
|---|---|
| Operating system | Windows |
| Node / npm versions | To record |
| Commit tested | To record |
| Test date | November 30, 2026 |
| Vitest version | 5.1.2 |
| Test file | `src/components/WhiteBox.test.tsx` |

## How to run the tests

Run the following commands from the repository root in a terminal. If the terminal is already in `portfolio-app`, skip the first command.

### 1. Prepare the testing environment

```cmd
cd portfolio-app
npm install
```

`cd portfolio-app` opens the application directory. `npm install` installs the dependencies listed in `package.json`, including the testing libraries if they have already been added to the project.

If the testing libraries have not yet been added, install them once using:

```cmd
npm install -D vitest @testing-library/react @testing-library/user-event jsdom @vitest/coverage-v8
```

This adds Vitest, React Testing Library, user-event, the simulated browser environment (jsdom), and the V8 coverage provider as development dependencies. The automated tests do not require the Vite development server or JSON Server to be running.

### 2. Execute the automated tests

```cmd
npx vitest run
```

Runs the automated test suite once and reports individual test results, failures, and the total number of passed and failed tests. Before corrections, the initial run produced 21 passes and 3 failures out of 24 tests.

### 3. Generate the code coverage report

```cmd
npx vitest run --coverage --coverage.reportOnFailure --coverage.include=src/components/Counter.tsx --coverage.include=src/components/TaskManager.tsx --coverage.include=src/hooks/useLocalStorage.ts
```

- `--coverage` enables V8 coverage measurement.
- `--coverage.reportOnFailure` generates the coverage report even if tests fail.
- `--coverage.include` limits the measured source files to the three files identified in the test plan.

The terminal displays statement, branch, function, and line coverage, along with any uncovered lines. Open `coverage/index.html` in a browser to view the generated HTML report.

### 4. Perform confirmation and regression testing

After a documented defect is corrected, run the relevant tests using their test-case IDs:

```cmd
npx vitest run src/components/WhiteBox.test.tsx -t "TW-04"
npx vitest run src/components/WhiteBox.test.tsx -t "TW-10"
```

The first command runs both invalid-input test cases. The second runs the malformed saved-data test. These commands verify whether the original failures have been corrected.

Then run `npx vitest run` again to execute the complete suite and check for regressions. Repeat the coverage command in Step 3 to measure coverage of the corrected code. Record the actual confirmation, regression, and final coverage results in the sections below.

### 5. Record environment information

```cmd
node -v
npm -v
git rev-parse HEAD
```

These commands display the Node.js version, npm version, and current Git commit identifier. Record them alongside the test results. If the tested code includes uncommitted changes, note that as well.

## Test design

- Statement/function testing: execute Counter handlers, Task Manager add/toggle handlers, and storage initialization and persistence effects.
- Branch testing: exercise matching/nonmatching task IDs, completed/incomplete rendering, and missing/present localStorage keys. Invalid input and malformed storage are requirement-based tests; the original implementation does not contain explicit validation/error-handling branches for them.
- Loop/iteration testing: exercise the array `map()` operations in Task Manager with zero, one and multiple tasks. Zero tasks exercises rendering; the update map is reached through Toggle only when at least one task exists. Counter and the storage hook contain no explicit loops.
- Asynchronous testing: fake timers exercise the immediate, 1999 ms and 2000 ms paths.
- CW-04 preserves intentional teaching behavior. CW-09 characterizes existing captured-count behavior pending team agreement, and is not a defect verdict. CW-13 checks observable behavior, not whether the timer itself was cancelled.

## Initial test execution

Initial execution completed before defect corrections. The coverage run reproduced the same results: 24 tests executed, 21 passed, 3 failed (87.5% pass rate). Counter: 13 passed; Task Manager and hook: 8 passed, 3 failed. Coverage run started at 21:37:18 and took 1.90 seconds.

| ID | Expected result | Actual result | Status |
|---|---|---|---|
| CW-01 | Starts at 0 | Counter displayed 0 | Pass |
| CW-02 | Increments to 1 | Counter displayed 1 | Pass |
| CW-03 | Increments to 3 | Counter displayed 3 | Pass |
| CW-04 | Intentional increment to 1 | Counter displayed 1 as intended | Pass |
| CW-05 | Correct increment to 2 | Counter displayed 2 | Pass |
| CW-06 | Remains at 0 immediately | Count remained 0 | Pass |
| CW-07 | Increments to 1 at 2000 ms | Count became 1 at 2000 ms | Pass |
| CW-08 | Remains at 0 at 1999 ms | Count remained 0 at 1999 ms | Pass |
| CW-09 | Characterization: count stays 1 after overlapping updates | Count remained 1 after overlapping updates | Pass |
| CW-10 | Nonzero count resets to 0 | Count reset to 0 | Pass |
| CW-11 | Zero remains 0 | Count remained 0 | Pass |
| CW-12 | Mixed sequence ends at 1 | Sequence ended at 1 | Pass |
| CW-13 | No exception or change to newly mounted counter | New Counter remained unaffected; test passed | Pass |
| TW-01 | Missing storage initializes empty list | Empty task list initialized | Pass |
| TW-02 | Existing tasks and statuses restored | Saved tasks and completion states restored | Pass |
| TW-03 | Valid task added and input cleared | Valid task added and input cleared | Pass |
| TW-04 (empty) | No task added or persisted | One empty task rendered; persistence assertion not reached | Fail |
| TW-04 (whitespace) | No task added or persisted | One whitespace-only task rendered; persistence assertion not reached | Fail |
| TW-05 | Only matching task toggles, in both directions | Only matching task toggled in both directions | Pass |
| TW-06 | Zero tasks render | Zero task entries rendered | Pass |
| TW-07 | One task renders and toggles | One task rendered and toggled | Pass |
| TW-08 | Multiple tasks render in order | Multiple tasks rendered in order | Pass |
| TW-09 | Updated status persists after remount | Updated completion status persisted after remount | Pass |
| TW-10 | Invalid saved data does not crash component | Rendering threw a SyntaxError due to malformed JSON | Fail |

## Code coverage

Coverage is scoped to the three source files listed above. Record the terminal summary and include the final generated HTML report.

| Metric | Target | Initial actual |
|---|---|---|
| Statements | >=94% | 100% |
| Lines | >=94% | 100% |
| Functions | 100% | 100% |
| Branches | 100% where feasible | 100% |

All initial coverage targets were met. No uncovered lines were reported.

| Source file | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| Counter.tsx | 100% | 100% | 100% | 100% |
| TaskManager.tsx | 100% | 100% | 100% | 100% |
| useLocalStorage.ts | 100% | 100% | 100% | 100% |
| All selected files | 100% | 100% | 100% | 100% |

Full measured coverage does not imply correct behavior. Three test executions failed despite full coverage. The original implementation lacks input validation and malformed JSON recovery.

## Defect handoff and confirmation testing

Send confirmed failures and supporting evidence to Cole for initial defect reporting. Copper implements corrections after documentation and reruns related tests and the full suite.

| Defect issue | Related test(s) | Correction commit | Confirmation result | Regression result |
|---|---|---|---|---|
| Empty/whitespace-only task accepted (issue number pending) | TW-04 (both inputs) | Pending | Pending | Pending |
| Malformed JSON prevents Task Manager rendering (issue number pending) | TW-10 | Pending | Pending | Pending |

## Final summary

- Initial test totals: 24 executed, 21 passed, 3 failed; two distinct defects identified.
- Initial quality assessment: all selected coverage goals met, but input validation and malformed-data recovery requirements were not met.
- Final test totals: pending execution.
- Remaining findings and quality assessment: pending execution.

### Initial failure evidence

- TW-04 (both inputs), test file line 94: expected task row count 0, received 1. The subsequent saved-data assertion was not reached.
- TW-10, test file line 126: expected rendering not to throw, but received `SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)` after setting `tasks` to `{bad`.
- Both findings reproduced in the initial run and both coverage runs. Cole will document the defects and Copper will correct and retest them.

## AI transparency

AI assisted with drafting the test suite and documentation.
