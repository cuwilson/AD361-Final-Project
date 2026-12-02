# AI-Assisted Testing

## Overview

AI was used to assist with designing, organizing, and improving the testing process. The recommendations were reviewed against the application requirements and test plan before being incorporated into the final test cases. All actual test results were obtained through test execution.

## AI-01: White-Box Testing

**Tester:** Copper  
**AI Tool:** ChatGPT

### Testing Activity

Developing automated white-box test cases using statement, branch, and loop testing.

### Context Provided

The application is a React portfolio project that I previously developed for another class. We decided to focus our testing on the Counter and Task Manager components, including the localStorage hook used by the Task Manager.

We had already written a test plan with several initial test cases, but I wanted to make sure they provided enough coverage and that I was applying the different white-box testing techniques correctly.

### Prompt

I'm working on the white-box testing portion of my software testing final. The application and test plan are located at https://github.com/cuwilson/AD361-Final-Project.

Our test plan focuses on the Counter, Task Manager, and useLocalStorage hook. Some of the tests we have already planned include:

- Checking the Counter's initial value.
- Testing each increment button and the Reset button.
- Checking that the delayed increment works.
- Adding valid and invalid tasks.
- Toggling tasks between Done and Not Done.
- Loading tasks with and without saved data.

The assignment requires statement, branch, and loop testing where applicable. I'm not entirely sure which tests would satisfy each technique, especially since there aren't any traditional loops in the components.

Review the three source files and Section 7.3 of our test plan. Help me organize the existing tests by technique and identify any additional scenarios needed to improve coverage.

Keep in mind that the incorrect Increment Twice button is an intentional demonstration from the original project and should not be treated as a defect.

We are using Vitest and React Testing Library. Provide recommended test cases with expected results and explain how they relate to the required testing techniques. Do not make changes to the application code.

### AI Response

The Counter, Task Manager, and useLocalStorage hook provide opportunities to apply the required white-box testing techniques.

#### Recommended Statement and Function Tests

| Component | Test Scenario | Expected Result |
|---|---|---|
| Counter | Initial render | Counter displays 0 |
| Counter | Increment | Count increases by 1 |
| Counter | Increment Twice | Count increases by 1 as intentionally demonstrated |
| Counter | Correct Increment Twice | Count increases by 2 |
| Counter | Delayed increment | Count increases after two seconds |
| Counter | Reset | Count returns to 0 |
| Task Manager | Add a valid task | Task is added and input clears |
| Task Manager | Toggle a task | Completion status changes |
| Local Storage Hook | Update saved data | Changes are written to localStorage |

#### Recommended Branch Tests

| Component | Condition | Test Scenarios |
|---|---|---|
| Task Manager | Task ID matches selected ID | Selected task changes |
| Task Manager | Task ID does not match selected ID | Other tasks remain unchanged |
| Task Manager | Task is completed | Done status is displayed |
| Task Manager | Task is incomplete | Not Done status is displayed |
| Local Storage Hook | Saved data exists | Existing data is restored |
| Local Storage Hook | Saved data does not exist | Initial value is used |

The Counter does not contain explicit conditional branches. Task Manager and the localStorage hook provide more meaningful opportunities for branch testing.

#### Recommended Loop and Iteration Tests

Although Task Manager does not contain a traditional `for` or `while` loop, its `map()` operations iterate through arrays of tasks.

| Scenario | Expected Result |
|---|---|
| Zero tasks | No task entries are rendered |
| One task | One task is rendered and can be toggled |
| Multiple tasks | All tasks are rendered and can be managed independently |

Additional testing recommendations:

- Use fake timers to test the delayed Counter increment without waiting two seconds during every test.
- Test the Counter immediately before and at the expected timer completion.
- Test empty and whitespace-only task inputs separately.
- Test persistence by unmounting and rendering Task Manager again.
- Test how the application responds to malformed saved JSON.
- Clear localStorage between independent tests.
- Generate a coverage report limited to the three files identified in the test plan.

Invalid input and malformed saved data should be tested against the expected application behavior, even if the current implementation does not handle those conditions.

### Evaluation and Application

The response helped clarify which parts of the application could be used for each testing technique. I used the recommendations to expand and organize the automated tests.

| Recommendation | Decision | Application |
|---|---|---|
| Test all Counter functions | Accepted | Included CW-01 through CW-13 |
| Use fake timers | Accepted and expanded | Tested immediate results, 1999 ms, and 2000 ms |
| Test matching and nonmatching task IDs | Accepted and expanded | TW-05 verifies that only the selected task changes and tests both completion directions |
| Test zero, one, and multiple tasks | Accepted | Included TW-06, TW-07, and TW-08 |
| Test saved and unsaved data | Accepted | Included TW-01 and TW-02 |
| Test persistence after remounting | Accepted | Included TW-09 |
| Test invalid task input | Revised | Used a parameterized test to execute TW-04 separately for empty and whitespace-only input |
| Test malformed saved JSON | Accepted | Included TW-10 |
| Classify invalid input as branch testing | Clarified | The original application does not contain validation branches for invalid task input. These tests verify expected behavior rather than existing branches. |

I also included additional Counter scenarios involving mixed button actions, resetting an already empty counter, overlapping delayed updates, and unmounting the component while a delayed update is pending.

The overlapping delayed update was documented as existing behavior rather than automatically classified as a defect. The intentional Increment Twice behavior was also preserved.

The completed automated suite contains 24 test executions. After running the tests, 21 passed and three failed. All three selected source files achieved 100% statement, branch, function, and line coverage.

The failed tests confirmed two separate defects involving task input validation and malformed saved data.

The final implementation and results are documented in:

- [WhiteBox.test.tsx](src/components/WhiteBox.test.tsx)
- [WhiteBoxTesting.md](WhiteBoxTesting.md)

## AI-02: Black-Box Testing

**Tester:** Copper  
**AI Tool:** ChatGPT

### Testing Activity

Developing manual black-box test cases using equivalence partitioning and state transition testing.

### Context Provided

The Task Manager allows users to enter tasks, add them to a list, and toggle their completion status. Tasks are also saved when the application is refreshed or reopened.

Our test plan already contained a list of scenarios we wanted to test. However, some of the scenarios overlapped, and it wasn't always clear which black-box testing technique they represented. I wanted to organize the tests and make the execution steps and expected results more specific.

### Prompt

I'm working on the black-box testing portion of our software testing final. We are manually testing a Task Manager within a React application.

The Task Manager has a text input, an Add button, and a list of tasks. Each task has a Done or Not Done status and a Toggle button.

Some of our planned test cases include:

- Adding normal tasks, empty tasks, and tasks containing only spaces.
- Adding multiple tasks and duplicate task titles.
- Adding a really long task title and special characters.
- Toggling a task between Done and Not Done.
- Making sure toggling one task doesn't affect the others.
- Refreshing the application and checking whether tasks are still there.
- Testing corrupted saved data.
- Testing the Enter key, rapid task creation, different screen sizes, and keyboard navigation.

We are required to use at least two black-box testing techniques. Our primary techniques are equivalence partitioning and state transition testing, but some of these scenarios seem more like exploratory testing.

Help me organize these scenarios into the appropriate testing techniques. Provide equivalence partition and state transition tables, along with clearer test steps and expected results.

There is no established maximum task title length, and we haven't determined whether pressing Enter should add a task.

Use the expected functionality described above rather than reviewing the internal source code. Leave actual results and pass/fail statuses blank because I will be performing the tests manually.

### AI Response

Equivalence partitioning and state transition testing are appropriate techniques for the Task Manager. Additional usability and robustness scenarios can be categorized as exploratory testing.

#### Equivalence Partitioning

| Classification | Partition | Representative Input | Expected Result |
|---|---|---|---|
| Task title | Valid, non-empty | Buy milk | Task is added |
| Task title | Invalid, empty | Empty string | No task is added |
| Task title | Invalid, whitespace-only | Three spaces | No task is added |
| Task title | Valid, special characters | `<b>test</b>` | Title displays as plain text |
| Task duplication | Unique title | Wash dishes | Task is added |
| Task duplication | Duplicate title | Buy milk entered twice | Both tasks are added |

#### State Transition Testing

| Current State | Action | Expected State |
|---|---|---|
| No task | Add valid task | Not Done |
| No task | Add invalid task | No task |
| Not Done | Click Toggle | Done |
| Done | Click Toggle | Not Done |
| Not Done | Refresh application | Not Done |
| Done | Refresh application | Done |

When multiple tasks exist, toggling one task should not change the status of any other task.

#### Recommended Exploratory Tests

| Scenario | Suggested Test | Expected Result |
|---|---|---|
| Long task title | Add a 500-character title | Task Manager remains usable |
| Corrupted saved data | Replace saved task data with malformed JSON and reload | Application handles the data without crashing |
| Enter key | Enter a task and press Enter | Record observed behavior |
| Rapid task creation | Add multiple valid tasks quickly | Each task appears independently |
| Responsive layout | Test mobile, tablet, and desktop viewport widths | Controls remain visible and functional |
| Keyboard accessibility | Navigate and operate controls without a mouse | Controls remain accessible |

The long task title should not be classified as boundary value analysis because no maximum title length has been established.

The Enter key test should be recorded as an exploratory observation rather than a failure unless keyboard submission is an established requirement.

Each manual test case should include a test-case ID, testing technique, preconditions, steps, expected result, actual result, and status.

Saved task data should be reset between independent testing scenarios but preserved during persistence tests.

### Evaluation and Application

The response helped separate the two required black-box testing techniques from the additional exploratory scenarios. I incorporated the recommendations into the black-box testing document and made the test instructions more specific.

| Recommendation | Decision | Application |
|---|---|---|
| Group inputs into equivalence partitions | Accepted | Created partitions for normal, empty, whitespace-only, special-character, unique, and duplicate task titles |
| Create state transition table | Accepted | Documented task creation, completion changes, and persistence |
| Test task independence | Expanded | TM-06 verifies that toggling the second of three tasks does not affect the other tasks |
| Test a 500-character title | Accepted | TM-09 tests long input and verifies that the status and Toggle button remain usable |
| Treat long input as boundary value analysis | Rejected as a classification | No maximum length was established, so TM-09 was classified as exploratory testing |
| Test special characters | Expanded | TM-10 uses both HTML-like text and additional symbols |
| Test duplicate titles | Expanded | TM-11 verifies that duplicate titles can be toggled independently |
| Test persistence | Expanded | Created separate tests for refreshing and closing and reopening the browser tab |
| Treat Enter key behavior as an observation | Accepted | TM-15 records the behavior without assigning a pass or fail status |
| Test different screen sizes | Expanded | TM-17 uses viewport widths of 375, 768, and 1280 pixels |
| Test keyboard accessibility | Accepted | TM-18 uses Tab and Space to add and toggle a task |
| Reset data between tests | Revised | Related tests reuse existing tasks when appropriate, particularly for state transition and persistence testing |

I also added specific browser Console commands to generate long task titles, introduce malformed test data, and restore the testing environment afterward. This makes the testing process easier for another person to reproduce.

During manual execution, I recorded actual results independently rather than using the previous white-box results to determine whether a black-box test passed or failed.

All 18 scenarios were executed. Fourteen passed, three failed, and one was recorded as an exploratory observation. The pass rate was 82.35% when excluding the observation-only scenario.

The failures independently confirmed the same two defects identified during white-box testing. Pressing Enter did not add a task, but clicking Add worked. Since Enter key submission was not an established requirement, it was documented as an observation rather than a defect.

Rapid task creation was tested manually and does not establish how the application behaves when tasks are created simultaneously.

The final test design, execution instructions, and actual results are documented in:

- [BlackBoxTesting.md](BlackBoxTesting.md)
