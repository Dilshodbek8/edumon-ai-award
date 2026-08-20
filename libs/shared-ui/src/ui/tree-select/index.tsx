'use client';

import { Check, ChevronDown, ChevronRight, X } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Button } from '../button';
import {
	Command,
	CommandEmpty,
	CommandInput,
	CommandItem,
	CommandList,
} from '../command';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';
import { TreeExplorer, type TreeExplorerItem } from '../tree-explorer';

/**
 * One node of the tree. Branch nodes (folders) are usually `selectable: false`
 * so only leaves (e.g. tests) can be picked, but a tree of selectable branches
 * works too.
 */
export interface TreeSelectNode {
	id: string;
	name: string;
	/** Whether this node can be chosen as the value. Defaults to true. */
	selectable?: boolean;
	disabled?: boolean;
	/** Small muted text after the name, e.g. a question count. */
	meta?: string;
	icon?: React.ComponentType<{ className?: string }>;
	children?: TreeSelectNode[];
}

export interface TreeSelectProps {
	data: TreeSelectNode[];
	value?: string;
	onChange: (value: string | undefined) => void;
	placeholder?: string;
	/** Rendered instead of the list when there are no nodes at all. */
	emptyMessage?: string;
	/** Rendered when a search matches nothing. */
	noResultsMessage?: string;
	searchPlaceholder?: string;
	disabled?: boolean;
	isClearable?: boolean;
	className?: string;
	/**
	 * Show the selected node's ancestors ("Folder / Subfolder / Test") on the
	 * trigger. This is the whole point of the tree select over a flat one:
	 * the parent stays visible after the menu closes.
	 */
	showPathInTrigger?: boolean;
	/** Expand every branch on first open. Defaults to false. */
	defaultExpandAll?: boolean;
	/** Rendered at the bottom of the popover, e.g. a "create new" link. */
	footer?: React.ReactNode;
	/**
	 * Menu body style. `list` (default) is a compact cmdk list. `explorer` uses
	 * the richer TreeExplorer: animated expand/collapse, expand-all/collapse-all,
	 * and hover info showing each node's full location.
	 */
	variant?: 'list' | 'explorer';
	id?: string;
}

interface FlatNode {
	node: TreeSelectNode;
	level: number;
	parentIds: string[];
	path: string[];
	hasChildren: boolean;
}

/** Depth-first flatten, carrying each node's ancestor chain along. */
function flattenTree(
	nodes: TreeSelectNode[],
	level = 0,
	parentIds: string[] = [],
	parentNames: string[] = [],
): FlatNode[] {
	return nodes.flatMap((node) => {
		const path = [...parentNames, node.name];
		const entry: FlatNode = {
			node,
			level,
			parentIds,
			path,
			hasChildren: !!node.children?.length,
		};
		return [
			entry,
			...flattenTree(
				node.children ?? [],
				level + 1,
				[...parentIds, node.id],
				path,
			),
		];
	});
}

const isSelectable = (node: TreeSelectNode) =>
	node.selectable !== false && !node.disabled;

/**
 * A searchable single-select whose options are a hierarchy. Branch nodes can be
 * expanded/collapsed; searching flattens the tree to matches AND keeps the
 * ancestors of each match visible so a result is never shown without context.
 */
export const TreeSelect: React.FC<TreeSelectProps> = ({
	data,
	value,
	onChange,
	placeholder,
	emptyMessage,
	noResultsMessage,
	searchPlaceholder,
	disabled,
	isClearable = true,
	className,
	showPathInTrigger = true,
	defaultExpandAll = false,
	footer,
	variant = 'list',
	id,
}) => {
	const { t } = useTranslation();
	const [open, setOpen] = React.useState(false);
	const [search, setSearch] = React.useState('');
	const [expanded, setExpanded] = React.useState<Set<string>>(new Set());

	const flat = React.useMemo(() => flattenTree(data), [data]);

	// Ids that may become the value; TreeExplorer has no notion of
	// "selectable", so folder clicks are filtered out against this.
	const selectableIds = React.useMemo(
		() => new Set(flat.filter((f) => isSelectable(f.node)).map((f) => f.node.id)),
		[flat],
	);

	// TreeSelectNode -> TreeExplorerItem. `meta` is folded into the label since
	// the explorer row has no dedicated slot for it. Only built for the explorer
	// variant so the default path costs nothing.
	const explorerData = React.useMemo<TreeExplorerItem[]>(() => {
		if (variant !== 'explorer') return [];
		const convert = (node: TreeSelectNode): TreeExplorerItem => ({
			id: node.id,
			name: node.meta ? `${node.name} · ${node.meta}` : node.name,
			type: node.children?.length ? 'folder' : 'file',
			children: node.children?.length ? node.children.map(convert) : undefined,
		});
		return data.map(convert);
	}, [data, variant]);

	const selected = React.useMemo(
		() => (value ? flat.find((f) => f.node.id === value) : undefined),
		[flat, value],
	);

	// Expand-all (when asked) and always reveal the branch holding the current
	// value, so reopening the menu lands on the selection rather than a
	// collapsed root.
	React.useEffect(() => {
		setExpanded((prev) => {
			const next = new Set(prev);
			if (defaultExpandAll) {
				for (const f of flat) if (f.hasChildren) next.add(f.node.id);
			}
			if (selected) for (const pid of selected.parentIds) next.add(pid);
			return next;
		});
	}, [flat, selected, defaultExpandAll]);

	const query = search.trim().toLowerCase();

	// While searching, show every match plus its ancestors (for context) and
	// ignore collapse state. Otherwise show only nodes whose ancestors are open.
	const visible = React.useMemo(() => {
		if (!query) {
			return flat.filter((f) => f.parentIds.every((pid) => expanded.has(pid)));
		}
		const keep = new Set<string>();
		for (const f of flat) {
			if (f.node.name.toLowerCase().includes(query)) {
				keep.add(f.node.id);
				for (const pid of f.parentIds) keep.add(pid);
			}
		}
		return flat.filter((f) => keep.has(f.node.id));
	}, [flat, expanded, query]);

	const toggle = React.useCallback((nodeId: string) => {
		setExpanded((prev) => {
			const next = new Set(prev);
			if (next.has(nodeId)) next.delete(nodeId);
			else next.add(nodeId);
			return next;
		});
	}, []);

	const handleSelect = React.useCallback(
		(f: FlatNode) => {
			// Branch nodes that can't be chosen act as expand/collapse toggles, so
			// clicking a folder never silently does nothing.
			if (!isSelectable(f.node)) {
				if (f.hasChildren) toggle(f.node.id);
				return;
			}
			onChange(f.node.id);
			// A selectable branch (a deck/folder that is itself a valid value) also
			// expands and keeps the menu open: clicking it is usually an attempt to
			// reach a child, and closing immediately made children unreachable
			// without hunting for the chevron. Leaves close, since there is nothing
			// left to drill into.
			if (f.hasChildren) {
				if (!expanded.has(f.node.id)) toggle(f.node.id);
				return;
			}
			setOpen(false);
			setSearch('');
		},
		[onChange, toggle, expanded],
	);

	const triggerLabel = selected
		? showPathInTrigger
			? selected.path.join(' / ')
			: selected.node.name
		: '';

	return (
		<Popover
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				if (!next) setSearch('');
			}}
		>
			<PopoverTrigger asChild>
				<Button
					id={id}
					type="button"
					variant="outline"
					role="combobox"
					aria-expanded={open}
					disabled={disabled}
					className={cn(
						'h-auto min-h-10 w-full justify-between gap-2 px-3 py-2 font-normal',
						!selected && 'text-muted-foreground',
						className,
					)}
				>
					<span className="truncate text-left">
						{triggerLabel || placeholder || t('Tanlang')}
					</span>
					<span className="flex shrink-0 items-center gap-1">
						{isClearable && selected && !disabled && (
							// Not a nested <button>: the trigger is already a button, so
							// this stays a span with button semantics.
							<span
								role="button"
								tabIndex={0}
								aria-label={t('Tozalash')}
								className="rounded-sm p-0.5 opacity-60 hover:bg-accent hover:opacity-100"
								onClick={(e) => {
									e.preventDefault();
									e.stopPropagation();
									onChange(undefined);
								}}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										e.stopPropagation();
										onChange(undefined);
									}
								}}
							>
								<X className="h-3.5 w-3.5" />
							</span>
						)}
						<ChevronDown className="h-4 w-4 opacity-50" />
					</span>
				</Button>
			</PopoverTrigger>

			<PopoverContent
				// v3 arbitrary-value syntax. `w-(--var)` is Tailwind v4 only and
				// silently compiled to nothing here, so the panel ignored the trigger
				// width and rendered at the default w-72.
				className="w-[var(--radix-popover-trigger-width)] min-w-[16rem] p-0"
				align="start"
			>
				{variant === 'explorer' ? (
					<div className="p-2">
						<TreeExplorer
							data={explorerData}
							singleSelect
							compact
							showInfo={false}
							searchPlaceholder={searchPlaceholder}
							className="max-h-64 overflow-y-auto"
							onSelectionChange={(items) => {
								const picked = items[0];
								// Folders are context only; ignore them as a value.
								if (!picked || !selectableIds.has(picked.id)) return;
								if (picked.id === value) return;
								onChange(picked.id);
								setOpen(false);
							}}
						/>
						{footer}
					</div>
				) : (
					/* cmdk's own filtering is disabled: the tree does its own matching so
					   ancestors of a match stay visible. */
					<Command shouldFilter={false}>
						<CommandInput
							placeholder={searchPlaceholder || t('Qidirish')}
							value={search}
							onValueChange={setSearch}
						/>
						<CommandList className="max-h-64">
							{visible.length === 0 && (
								<CommandEmpty>
									{data.length === 0
										? emptyMessage || t('Natija topilmadi')
										: noResultsMessage || t('Natija topilmadi')}
								</CommandEmpty>
							)}
							{visible.map((f) => {
								const selectable = isSelectable(f.node);
								const isOpen = expanded.has(f.node.id) || !!query;
								const Icon = f.node.icon;
								const isCurrent = f.node.id === value;
								return (
									<CommandItem
										key={f.node.id}
										value={f.node.id}
										disabled={f.node.disabled}
										onSelect={() => handleSelect(f)}
										className={cn(
											'cursor-pointer',
											!selectable && 'text-muted-foreground',
											isCurrent && 'bg-accent/60',
										)}
										// Indent by depth so the hierarchy reads at a glance.
										style={{ paddingLeft: `${0.5 + f.level * 1.15}rem` }}
									>
										{f.hasChildren ? (
											// A real button, not a bare svg: CommandItem sets
											// `[&_svg]:pointer-events-none`, so an icon-only handler
											// never fires and the click falls through to selecting
											// the row. `pointer-events-auto` re-enables hit-testing;
											// the inline style repeats it so the behaviour does not
											// silently depend on that utility class surviving a
											// Tailwind config change (jsdom loads no CSS, so no test
											// can catch it if it does).
											<button
												type="button"
												aria-label={isOpen ? t('Yopish') : t('Ochish')}
												style={{ pointerEvents: 'auto' }}
												className="pointer-events-auto -m-1 shrink-0 rounded p-1 hover:bg-accent"
												onPointerDown={(e) => {
													// cmdk selects on pointer-down, so stopping the click
													// alone is too late to prevent the row selection.
													e.preventDefault();
													e.stopPropagation();
													toggle(f.node.id);
												}}
											>
												<ChevronRight
													className={cn(
														'h-3.5 w-3.5 transition-transform',
														isOpen && 'rotate-90',
													)}
												/>
											</button>
										) : (
											<span className="w-3.5 shrink-0" />
										)}
										{Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
										<span className={cn('truncate', !selectable && 'font-medium')}>
											{f.node.name}
										</span>
										{f.node.meta && (
											<span className="ml-auto shrink-0 text-xs text-muted-foreground">
												{f.node.meta}
											</span>
										)}
										{isCurrent && (
											<Check
												className={cn('h-4 w-4 shrink-0', !f.node.meta && 'ml-auto')}
											/>
										)}
									</CommandItem>
								);
							})}
						</CommandList>
						{footer}
					</Command>
				)}
			</PopoverContent>
		</Popover>
	);
};

TreeSelect.displayName = 'TreeSelect';
