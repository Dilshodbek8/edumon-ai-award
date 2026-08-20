import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TreeExplorer, type TreeExplorerItem } from './index';

// i18n isn't initialised in this unit test environment; react-i18next's `t`
// would otherwise throw. Return the key so assertions read naturally.
vi.mock('react-i18next', () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}));

// framer-motion animates height/opacity via rAF, which jsdom doesn't drive.
// Render its motion elements as plain divs so children are queryable.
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

const DATA: TreeExplorerItem[] = [
	{
		id: 'grammar',
		name: 'Grammar',
		type: 'folder',
		children: [
			{
				id: 'unit-3',
				name: 'Unit 3',
				type: 'folder',
				children: [
					{ id: 't1', name: 'Present Perfect Quiz', type: 'file' },
					{ id: 't2', name: 'Past Simple Quiz', type: 'file' },
				],
			},
		],
	},
	{
		id: 'vocab',
		name: 'Vocabulary',
		type: 'folder',
		children: [{ id: 't3', name: 'Present Perfect Quiz', type: 'file' }],
	},
];

afterEach(cleanup);

describe('TreeExplorer', () => {
	it('hides nested items until their folder is expanded', () => {
		render(<TreeExplorer data={DATA} />);
		expect(screen.getByText('Grammar')).toBeTruthy();
		expect(screen.queryByText('Unit 3')).toBeNull();

		fireEvent.click(screen.getByText('Grammar'));
		expect(screen.getByText('Unit 3')).toBeTruthy();
	});

	it('keeps ancestor folders visible for a search match', () => {
		render(<TreeExplorer data={DATA} />);
		fireEvent.change(screen.getByPlaceholderText('Qidirish'), {
			target: { value: 'Past Simple' },
		});

		// The match plus the folders it lives in — context is never stripped.
		expect(screen.getByText('Past Simple Quiz')).toBeTruthy();
		expect(screen.getByText('Grammar')).toBeTruthy();
		expect(screen.getByText('Unit 3')).toBeTruthy();
		// Unrelated branch is filtered out.
		expect(screen.queryByText('Vocabulary')).toBeNull();
	});

	it('reports an empty state when nothing matches', () => {
		render(<TreeExplorer data={DATA} />);
		fireEvent.change(screen.getByPlaceholderText('Qidirish'), {
			target: { value: 'zzzz' },
		});
		expect(screen.getByText('Natija topilmadi')).toBeTruthy();
	});

	it('expand all reveals every descendant, collapse all hides them', () => {
		render(<TreeExplorer data={DATA} />);
		fireEvent.click(screen.getByText('Hammasini ochish'));
		expect(screen.getAllByText('Present Perfect Quiz')).toHaveLength(2);

		fireEvent.click(screen.getByText('Hammasini yopish'));
		expect(screen.queryByText('Present Perfect Quiz')).toBeNull();
	});

	it('single-select mode never accumulates a multi selection', () => {
		const onSelectionChange = vi.fn();
		render(
			<TreeExplorer
				data={DATA}
				singleSelect
				onSelectionChange={onSelectionChange}
			/>,
		);
		fireEvent.click(screen.getByText('Hammasini ochish'));

		fireEvent.click(screen.getAllByText('Present Perfect Quiz')[0]);
		fireEvent.click(screen.getByText('Past Simple Quiz'), { ctrlKey: true });

		const last = onSelectionChange.mock.calls.at(-1)?.[0] as TreeExplorerItem[];
		expect(last).toHaveLength(1);
		expect(last[0].id).toBe('t2');
	});

	it('ctrl-click accumulates a selection when multi-select is allowed', () => {
		const onSelectionChange = vi.fn();
		render(<TreeExplorer data={DATA} onSelectionChange={onSelectionChange} />);
		fireEvent.click(screen.getByText('Hammasini ochish'));

		fireEvent.click(screen.getAllByText('Present Perfect Quiz')[0]);
		fireEvent.click(screen.getByText('Past Simple Quiz'), { ctrlKey: true });

		const last = onSelectionChange.mock.calls.at(-1)?.[0] as TreeExplorerItem[];
		expect(last.map((i) => i.id).sort()).toEqual(['t1', 't2']);
	});

	it('survives a cyclic children graph instead of overflowing the stack', () => {
		const a: TreeExplorerItem = { id: 'a', name: 'A', type: 'folder' };
		const b: TreeExplorerItem = { id: 'b', name: 'B', type: 'folder' };
		a.children = [b];
		b.children = [a]; // cycle

		expect(() => render(<TreeExplorer data={[a]} />)).not.toThrow();
		expect(screen.getByText('A')).toBeTruthy();
	});
});
