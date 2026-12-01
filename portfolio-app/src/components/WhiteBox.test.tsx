// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Counter from './Counter';
import TaskManager from './TaskManager';

// Place this file in portfolio-app/src/components/.
beforeEach(() => { localStorage.removeItem('tasks'); });
afterEach(() => {
    cleanup();
    if (vi.isFakeTimers()) vi.clearAllTimers();
    vi.useRealTimers();
    localStorage.removeItem('tasks');
});

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name, exact: true }));
const count = (value: number) => expect(screen.getByRole('heading', { name: `Counter: ${value}` })).toBeTruthy();
const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

describe('Counter — statements, functions and asynchronous updates', () => {
    it('CW-01: initial render', () => { render(<Counter />); count(0); });
    it('CW-02: increment once', () => { render(<Counter />); click('Increment'); count(1); });
    it('CW-03: increment three times', () => {
        render(<Counter />); click('Increment'); click('Increment'); click('Increment'); count(3);
    });
    it('CW-04: intentional incorrect state update increments by one', () => {
        render(<Counter />); click('Increment Twice'); count(1);
    });
    it('CW-05: functional updates increment by two', () => {
        render(<Counter />); click('Correct Increment Twice'); count(2);
    });
    it('CW-06: delayed increment does not change count immediately', () => {
        vi.useFakeTimers(); render(<Counter />); click('Increment with Delay'); count(0);
    });
    it('CW-07: delayed increment executes at 2000 ms', () => {
        vi.useFakeTimers(); render(<Counter />); click('Increment with Delay'); advance(2000); count(1);
    });
    it('CW-08: delayed increment has not executed at 1999 ms', () => {
        vi.useFakeTimers(); render(<Counter />); click('Increment with Delay'); advance(1999); count(0);
    });
    it('CW-09: characterize captured count during overlapping updates', () => {
        vi.useFakeTimers(); render(<Counter />); click('Increment with Delay'); click('Increment'); count(1);
        advance(2000);
        // Characterization only: existing closure behavior, not an agreed product requirement.
        count(1);
    });
    it('CW-10: reset nonzero count', () => {
        render(<Counter />); click('Correct Increment Twice'); click('Increment'); click('Reset'); count(0);
    });
    it('CW-11: reset zero', () => { render(<Counter />); click('Reset'); count(0); });
    it('CW-12: mixed actions', () => {
        render(<Counter />); click('Increment'); click('Correct Increment Twice'); count(3); click('Reset'); click('Increment'); count(1);
    });
    it('CW-13: pending update after unmount does not affect a new Counter', () => {
        vi.useFakeTimers(); const view = render(<Counter />); click('Increment with Delay'); view.unmount();
        render(<Counter />); expect(() => advance(2000)).not.toThrow(); count(0);
    });
});

type Task = { id: number; title: string; completed: boolean };
const tasks: Task[] = [
    { id: 1, title: 'Buy milk', completed: false },
    { id: 2, title: 'Read book', completed: true },
    { id: 3, title: 'Walk dog', completed: false },
];
const seed = (items: Task[]) => localStorage.setItem('tasks', JSON.stringify(items));
const rows = () => within(screen.getByRole('list')).queryAllByRole('listitem');
const saved = () => JSON.parse(localStorage.getItem('tasks') ?? 'null') as Task[];

describe('Task Manager and useLocalStorage — statements, branches and iterations', () => {
    it('TW-01: missing storage key uses initial value', () => {
        expect(localStorage.getItem('tasks')).toBeNull(); render(<TaskManager />); expect(rows()).toHaveLength(0); expect(saved()).toEqual([]);
    });
    it('TW-02: existing storage key restores tasks and completion states', () => {
        seed(tasks); render(<TaskManager />); expect(rows()).toHaveLength(3);
        expect(within(rows()[0]).getByText('Not Done', { exact: true })).toBeTruthy();
        expect(within(rows()[1]).getByText('Done', { exact: true })).toBeTruthy();
        expect(screen.getByText('Walk dog')).toBeTruthy();
    });
    it('TW-03: add valid task and clear input', async () => {
        const user = userEvent.setup(); render(<TaskManager />);
        const input = screen.getByRole('textbox') as HTMLInputElement;
        await user.type(input, 'Buy milk'); await user.click(screen.getByRole('button', { name: 'Add' }));
        expect(rows()).toHaveLength(1); expect(within(rows()[0]).getByText('Buy milk')).toBeTruthy();
        expect(within(rows()[0]).getByText('Not Done')).toBeTruthy(); expect(input.value).toBe('');
        expect(saved()).toEqual([{ id: expect.any(Number), title: 'Buy milk', completed: false }]);
    });
    it.each([['empty', ''], ['whitespace', '   ']])('TW-04: reject %s task input', async (_label, title) => {
        const user = userEvent.setup(); render(<TaskManager />);
        if (title) await user.type(screen.getByRole('textbox'), title);
        await user.click(screen.getByRole('button', { name: 'Add' }));
        // Assert the requirement, not the current defective behavior.
        expect(rows()).toHaveLength(0); expect(saved()).toEqual([]);
    });
    it('TW-05: matching and nonmatching branches; toggle both directions', () => {
        seed(tasks); render(<TaskManager />);
        fireEvent.click(within(rows()[0]).getByRole('button', { name: 'Toggle' }));
        expect(saved()).toEqual([{ ...tasks[0], completed: true }, tasks[1], tasks[2]]);
        expect(within(rows()[0]).getByText('Done', { exact: true })).toBeTruthy();
        fireEvent.click(within(rows()[0]).getByRole('button', { name: 'Toggle' }));
        expect(saved()).toEqual(tasks);
        expect(within(rows()[0]).getByText('Not Done', { exact: true })).toBeTruthy();
    });
    it('TW-06: zero iterations of task rendering', () => {
        seed([]); render(<TaskManager />); expect(rows()).toHaveLength(0);
    });
    it('TW-07: one iteration of rendering and updating', () => {
        seed([tasks[0]]); render(<TaskManager />); expect(rows()).toHaveLength(1);
        fireEvent.click(within(rows()[0]).getByRole('button', { name: 'Toggle' }));
        expect(saved()).toEqual([{ ...tasks[0], completed: true }]);
    });
    it('TW-08: multiple iterations render all tasks in order', () => {
        seed(tasks); render(<TaskManager />); expect(rows()).toHaveLength(3);
        tasks.forEach((task, i) => expect(within(rows()[i]).getByText(task.title)).toBeTruthy());
    });
    it('TW-09: completion update persists after remount', () => {
        seed(tasks); const view = render(<TaskManager />);
        fireEvent.click(within(rows()[1]).getByRole('button', { name: 'Toggle' }));
        expect(saved()).toEqual([tasks[0], { ...tasks[1], completed: false }, tasks[2]]);
        view.unmount(); render(<TaskManager />);
        expect(within(rows()[1]).getByText('Not Done', { exact: true })).toBeTruthy();
    });
    it('TW-10: malformed saved data is handled without crashing', () => {
        localStorage.setItem('tasks', '{bad');
        expect(() => render(<TaskManager />)).not.toThrow();
        expect(screen.getByRole('heading', { name: 'Tasks' })).toBeTruthy();
    });
});
