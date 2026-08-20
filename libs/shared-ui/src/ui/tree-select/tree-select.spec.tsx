import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TreeSelect, type TreeSelectNode } from './index';

vi.mock('react-i18next', () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}));

// cmdk observes its list for sizing; jsdom ships no ResizeObserver, and the
// resulting throw surfaces as an unrelated test failure.
globalThis.ResizeObserver ??= class {
	observe() {}
	unobserve() {}
	disconnect() {}
} as unknown as typeof ResizeObserver;

// jsdom implements neither, and Radix calls both when opening a popover.
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;

vi.mock('framer-motion', () => ({
	AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
	motion: new Proxy(
		{},
		{
			get:
				() =>
				({ children, ...props }: any) => {
					const {
						initial: _i,
						animate: _a,
						exit: _e,
						transition: _t,
						forceMount: _f,
						...rest
					} = props;
					return <div {...rest}>{children}</div>;
				},
		},
	),
}));

const DATA: TreeSelectNode[] = [
	{
		id: 'grammar',
		name: 'Grammar',
		selectable: false,
		children: [
			{
				id: 'unit-3',
				name: 'Unit 3',
				selectable: false,
				children: [{ id: 't1', name: 'Present Perfect Quiz', meta: '10 savol' }],
			},
		],
	},
	{
		id: 'vocab',
		name: 'Vocabulary',
		selectable: false,
		children: [{ id: 't2', name: 'Food Words', meta: '5 savol' }],
	},
];

afterEach(cleanup);

describe('TreeSelect', () => {
	it('shows the placeholder until something is chosen', () => {
		render(
			<TreeSelect data={DATA} onChange={() => {}} placeholder="Pick a test" />,
		);
		expect(screen.getByText('Pick a test')).toBeTruthy();
	});

	it('shows the full ancestor path of the selected node on the trigger', () => {
		render(<TreeSelect data={DATA} value="t1" onChange={() => {}} />);
		// The whole point of the tree select: the folder stays visible after the
		// menu closes, so same-named tests in different folders are distinguishable.
		expect(
			screen.getByText('Grammar / Unit 3 / Present Perfect Quiz'),
		).toBeTruthy();
	});

	it('can show just the node name when the path is not wanted', () => {
		render(
			<TreeSelect
				data={DATA}
				value="t1"
				onChange={() => {}}
				showPathInTrigger={false}
			/>,
		);
		expect(screen.getByText('Present Perfect Quiz')).toBeTruthy();
	});

	it('clears the value from the trigger', () => {
		const onChange = vi.fn();
		render(<TreeSelect data={DATA} value="t1" onChange={onChange} />);
		fireEvent.click(screen.getByLabelText('Tozalash'));
		expect(onChange).toHaveBeenCalledWith(undefined);
	});

	describe('selectable branches (deck / folder pickers)', () => {
		// Decks and test folders ARE the value, so their branches are selectable —
		// unlike the homework picker, where folders are context for a leaf.
		const DECKS: TreeSelectNode[] = [
			{
				id: 'home',
				name: 'Home',
				meta: '5 ta karta',
				children: [
					{ id: 'home-a', name: 'Home A', meta: '2 ta karta' },
					{ id: 'home-b', name: 'Home B', meta: '3 ta karta' },
				],
			},
			{ id: 'solo', name: 'Solo', meta: '1 ta karta' },
		];

		const openMenu = () => fireEvent.click(screen.getByRole('combobox'));

		it('expands a selectable parent instead of closing, so children stay reachable', () => {
			// Reported bug: clicking "Home" selected it and shut the menu, making
			// its children impossible to reach without finding the chevron.
			const onChange = vi.fn();
			render(<TreeSelect data={DECKS} onChange={onChange} />);
			openMenu();

			expect(screen.queryByText('Home A')).toBeNull();
			fireEvent.click(screen.getByText('Home'));

			// Still chosen (it is a valid value) …
			expect(onChange).toHaveBeenCalledWith('home');
			// … but the menu stayed open and revealed the children.
			expect(screen.getByText('Home A')).toBeTruthy();
		});

		it('closes after picking a leaf, where there is nothing to drill into', () => {
			const onChange = vi.fn();
			render(<TreeSelect data={DECKS} onChange={onChange} />);
			openMenu();

			expect(screen.getByPlaceholderText('Qidirish')).toBeTruthy();
			fireEvent.click(screen.getByText('Solo'));
			expect(onChange).toHaveBeenCalledWith('solo');
			// Menu closed: its search box is gone.
			expect(screen.queryByPlaceholderText('Qidirish')).toBeNull();
		});

		it('collapses via the chevron without changing the value', () => {
			// The chevron used to be a bare <svg> inside CommandItem, which sets
			// `[&_svg]:pointer-events-none`, so its handler never fired and the
			// click fell through to selecting the row.
			const onChange = vi.fn();
			render(<TreeSelect data={DECKS} onChange={onChange} />);
			openMenu();

			const chevron = screen.getByLabelText('Ochish');
			fireEvent.pointerDown(chevron);
			expect(screen.getByText('Home A')).toBeTruthy();
			// Expanding is not selecting.
			expect(onChange).not.toHaveBeenCalled();

			fireEvent.pointerDown(screen.getByLabelText('Yopish'));
			expect(screen.queryByText('Home A')).toBeNull();
			expect(onChange).not.toHaveBeenCalled();
		});
	});

	describe('explorer variant', () => {
		const openMenu = () => {
			// The trigger is the combobox button.
			fireEvent.click(screen.getByRole('combobox'));
		};

		it('selects a leaf and reports its id', () => {
			const onChange = vi.fn();
			render(<TreeSelect variant="explorer" data={DATA} onChange={onChange} />);
			openMenu();

			// Compact mode renders expand-all icon-only, so target its title.
			fireEvent.click(screen.getByTitle('Hammasini ochish'));
			fireEvent.click(screen.getByText('Present Perfect Quiz · 10 savol'));

			expect(onChange).toHaveBeenCalledWith('t1');
		});

		it('ignores clicks on non-selectable folders', () => {
			const onChange = vi.fn();
			render(<TreeSelect variant="explorer" data={DATA} onChange={onChange} />);
			openMenu();

			fireEvent.click(screen.getByText('Grammar'));
			// Folders are context only; clicking one must not become the value.
			expect(onChange).not.toHaveBeenCalled();
		});
	});
});
