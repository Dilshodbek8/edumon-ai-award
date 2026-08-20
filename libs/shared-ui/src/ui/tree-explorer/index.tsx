'use client';

/**
 * Rich tree explorer ported from https://github.com/neigebaie/shadcn-ui-tree-view
 * (MIT). Adapted for this codebase:
 *   - named TreeExplorer, since `TreeView` is already taken by ui/tree-view
 *   - all user-facing strings run through i18n instead of hardcoded English
 *   - theme tokens (accent/primary) instead of hardcoded orange/blue
 *   - ancestor paths and check states are computed from precomputed maps rather
 *     than re-walking the tree per node (the upstream `getItemPath` re-scans all
 *     items for every rendered row and can recurse indefinitely on a cycle)
 *   - drag-select and multi-select are opt-in, so the common "pick one" case
 *     doesn't inherit file-manager behaviour
 *   - the context menu is skipped entirely when no menu items are supplied,
 *     leaving the browser's native menu intact
 */

import { AnimatePresence, motion } from 'framer-motion';
import {
	Box,
	ChevronDown,
	ChevronRight,
	Folder,
	Info,
	Search,
	X,
} from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Badge } from '../badge';
import { Button } from '../button';
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '../collapsible';
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuTrigger,
} from '../context-menu';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../hover-card';
import { Input } from '../input';

export interface TreeExplorerItem {
	id: string;
	name: string;
	/** Free-form kind used to look up an icon in `iconMap` (e.g. "folder"). */
	type: string;
	children?: TreeExplorerItem[];
	checked?: boolean;
}

export interface TreeExplorerIconMap {
	[key: string]: React.ReactNode | undefined;
}

export interface TreeExplorerMenuItem {
	id: string;
	label: string;
	icon?: React.ReactNode;
	action: (items: TreeExplorerItem[]) => void;
}

export interface TreeExplorerProps {
	className?: string;
	data: TreeExplorerItem[];
	showExpandAll?: boolean;
	showCheckboxes?: boolean;
	showInfo?: boolean;
	searchPlaceholder?: string;
	selectionText?: string;
	/** Select at most one item. Range/multi selection is disabled. */
	singleSelect?: boolean;
	/** Enable drag-to-select. Off by default: it fights with page scrolling. */
	enableDragSelect?: boolean;
	/**
	 * Render for embedding inside a popover: the search bar becomes a flat
	 * header (no inner border/focus ring stacking on the panel's own border),
	 * expand-all labels collapse to icons, and rows tighten up.
	 */
	compact?: boolean;
	checkboxLabels?: { check: string; uncheck: string };
	getIcon?: (item: TreeExplorerItem, depth: number) => React.ReactNode;
	onSelectionChange?: (selectedItems: TreeExplorerItem[]) => void;
	onCheckChange?: (item: TreeExplorerItem, checked: boolean) => void;
	iconMap?: TreeExplorerIconMap;
	menuItems?: TreeExplorerMenuItem[];
}

type CheckState = 'checked' | 'unchecked' | 'indeterminate';

interface TreeMaps {
	byId: Map<string, TreeExplorerItem>;
	/** id -> ancestor names, root first. */
	pathById: Map<string, string[]>;
	/** Every node in render order, used for range selection. */
	order: string[];
}

const DRAG_THRESHOLD = 10;

/** Stable identity so root rows don't get a new Set on every render. */
const EMPTY_ANCESTORS: ReadonlySet<string> = new Set<string>();

/**
 * Walk the tree once, collecting lookups the rows need. `seen` guards against a
 * cyclic `children` graph, which would otherwise recurse until the stack blows.
 */
const buildMaps = (items: TreeExplorerItem[]): TreeMaps => {
	const byId = new Map<string, TreeExplorerItem>();
	const pathById = new Map<string, string[]>();
	const order: string[] = [];

	const walk = (
		item: TreeExplorerItem,
		ancestors: string[],
		seen: Set<string>,
	) => {
		if (seen.has(item.id)) return;
		const nextSeen = new Set(seen).add(item.id);
		byId.set(item.id, item);
		pathById.set(item.id, [...ancestors, item.name]);
		order.push(item.id);
		for (const child of item.children ?? []) {
			walk(child, [...ancestors, item.name], nextSeen);
		}
	};

	for (const item of items) walk(item, [], new Set());
	return { byId, pathById, order };
};

/** Roll a folder's state up from its descendants (bottom-up tri-state). */
const getCheckState = (
	item: TreeExplorerItem,
	seen: ReadonlySet<string> = new Set(),
): CheckState => {
	const children = seen.has(item.id) ? undefined : item.children;
	if (!children || children.length === 0) {
		return item.checked ? 'checked' : 'unchecked';
	}
	const nextSeen = new Set(seen).add(item.id);
	let checked = 0;
	let indeterminate = 0;
	for (const child of children) {
		const state = getCheckState(child, nextSeen);
		if (state === 'checked') checked++;
		else if (state === 'indeterminate') indeterminate++;
	}
	if (checked === children.length) return 'checked';
	if (checked > 0 || indeterminate > 0) return 'indeterminate';
	return 'unchecked';
};

const collectDescendants = (
	item: TreeExplorerItem,
	seen: ReadonlySet<string> = new Set(),
): TreeExplorerItem[] => {
	if (seen.has(item.id)) return [];
	const nextSeen = new Set(seen).add(item.id);
	const out: TreeExplorerItem[] = [item];
	for (const child of item.children ?? [])
		out.push(...collectDescendants(child, nextSeen));
	return out;
};

const TriStateBox: React.FC<{ state: CheckState }> = ({ state }) => {
	if (state === 'checked') {
		return (
			<div className="flex h-4 w-4 items-center justify-center rounded border border-primary bg-primary">
				<svg
					className="h-3 w-3 text-primary-foreground"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					aria-hidden="true"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M5 13l4 4L19 7"
					/>
				</svg>
			</div>
		);
	}
	if (state === 'indeterminate') {
		return (
			<div className="flex h-4 w-4 items-center justify-center rounded border border-primary bg-primary">
				<div className="h-0.5 w-2 bg-primary-foreground" />
			</div>
		);
	}
	return <div className="h-4 w-4 rounded border border-input" />;
};

interface TreeRowProps {
	item: TreeExplorerItem;
	depth: number;
	/** Ids of this row's ancestors, used to stop a cyclic children graph. */
	ancestorIds: ReadonlySet<string>;
	maps: TreeMaps;
	selectedIds: Set<string>;
	expandedIds: Set<string>;
	singleSelect: boolean;
	showCheckboxes: boolean;
	showInfo: boolean;
	iconMap?: TreeExplorerIconMap;
	menuItems?: TreeExplorerMenuItem[];
	getIcon?: (item: TreeExplorerItem, depth: number) => React.ReactNode;
	onRowClick: (item: TreeExplorerItem, e: React.MouseEvent) => void;
	onToggleExpand: (id: string, open: boolean) => void;
	onCheckChange?: (item: TreeExplorerItem, checked: boolean) => void;
	getSelectedItems: () => TreeExplorerItem[];
}

const TreeRow: React.FC<TreeRowProps> = ({
	item,
	depth,
	ancestorIds,
	maps,
	selectedIds,
	expandedIds,
	singleSelect,
	showCheckboxes,
	showInfo,
	iconMap,
	menuItems,
	getIcon,
	onRowClick,
	onToggleExpand,
	onCheckChange,
	getSelectedItems,
}) => {
	const { t } = useTranslation();
	// A node that already appears among its own ancestors would recurse forever.
	const hasChildren = !!item.children?.length && !ancestorIds.has(item.id);
	const isOpen = expandedIds.has(item.id);
	const isSelected = selectedIds.has(item.id);

	const defaultIconMap: TreeExplorerIconMap = React.useMemo(
		() => ({
			file: <Box className="h-4 w-4 text-muted-foreground" />,
			folder: <Folder className="h-4 w-4 text-muted-foreground" />,
		}),
		[],
	);

	const renderIcon = () => {
		if (getIcon) return getIcon(item, depth);
		const map = iconMap ?? defaultIconMap;
		return map[item.type] ?? map.folder ?? defaultIconMap.folder;
	};

	// Only meaningful when collapsed: tells the user a hidden subtree is selected.
	const selectedDescendantCount = React.useMemo(() => {
		if (!hasChildren || isOpen) return 0;
		return collectDescendants(item).filter(
			(d) => d.id !== item.id && selectedIds.has(d.id),
		).length;
	}, [hasChildren, isOpen, item, selectedIds]);

	const checkState = showCheckboxes ? getCheckState(item) : 'unchecked';

	// Recomputed once per row and handed to children as their ancestor set.
	const nextAncestorIds = React.useMemo(
		() => new Set([...ancestorIds, item.id]),
		[ancestorIds, item.id],
	);

	const row = (
		<div>
			<div
				data-tree-item
				data-id={item.id}
				data-depth={depth}
				data-folder-closed={hasChildren && !isOpen}
				className={cn(
					'cursor-pointer select-none px-1',
					isSelected ? 'bg-accent text-accent-foreground' : 'text-foreground',
				)}
				style={{ paddingLeft: `${depth * 20}px` }}
				onClick={(e) => onRowClick(item, e)}
				onKeyDown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						onRowClick(item, e as unknown as React.MouseEvent);
					}
				}}
			>
				<div className="flex h-8 items-center">
					<div
						className={cn(
							'group flex flex-1 items-center gap-2',
							!hasChildren && 'pl-8',
						)}
					>
						{hasChildren && (
							<Collapsible
								open={isOpen}
								onOpenChange={(open) => onToggleExpand(item.id, open)}
							>
								<CollapsibleTrigger asChild onClick={(e) => e.stopPropagation()}>
									<Button variant="ghost" size="icon" className="h-6 w-6">
										<motion.div
											initial={false}
											animate={{ rotate: isOpen ? 90 : 0 }}
											transition={{ duration: 0.1 }}
										>
											<ChevronRight className="h-4 w-4" />
										</motion.div>
									</Button>
								</CollapsibleTrigger>
							</Collapsible>
						)}

						{showCheckboxes && (
							<div
								role="checkbox"
								aria-checked={
									checkState === 'indeterminate' ? 'mixed' : checkState === 'checked'
								}
								tabIndex={0}
								className="relative flex h-4 w-4 cursor-pointer items-center justify-center hover:opacity-80"
								onClick={(e) => {
									e.stopPropagation();
									onCheckChange?.(item, checkState !== 'checked');
								}}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										e.stopPropagation();
										onCheckChange?.(item, checkState !== 'checked');
									}
								}}
							>
								<TriStateBox state={checkState} />
							</div>
						)}

						{renderIcon()}
						<span className="flex-1 truncate">{item.name}</span>

						{selectedDescendantCount > 0 && (
							<Badge variant="secondary" className="mr-2">
								{selectedDescendantCount} {t('tanlandi')}
							</Badge>
						)}

						{showInfo && (
							<HoverCard>
								<HoverCardTrigger asChild>
									<Button
										variant="ghost"
										size="sm"
										className="h-6 w-6 items-center justify-center p-0 opacity-0 group-hover:opacity-100"
										onClick={(e) => e.stopPropagation()}
									>
										<Info className="h-4 w-4 text-muted-foreground" />
									</Button>
								</HoverCardTrigger>
								<HoverCardContent className="w-80">
									<div className="space-y-2">
										<h4 className="text-sm font-semibold">{item.name}</h4>
										<div className="space-y-1 text-sm text-muted-foreground">
											<div>
												<span className="font-medium">{t('Joylashuv')}:</span>{' '}
												{(maps.pathById.get(item.id) ?? [item.name]).join(' → ')}
											</div>
											{hasChildren && (
												<div>
													<span className="font-medium">{t('Elementlar')}:</span>{' '}
													{item.children?.length ?? 0}
												</div>
											)}
										</div>
									</div>
								</HoverCardContent>
							</HoverCard>
						)}
					</div>
				</div>
			</div>

			{hasChildren && (
				<Collapsible
					open={isOpen}
					onOpenChange={(open) => onToggleExpand(item.id, open)}
				>
					<AnimatePresence initial={false}>
						{isOpen && (
							<CollapsibleContent forceMount asChild>
								<motion.div
									initial={{ height: 0, opacity: 0 }}
									animate={{ height: 'auto', opacity: 1 }}
									exit={{ height: 0, opacity: 0 }}
									transition={{ duration: 0.05 }}
									className="overflow-hidden"
								>
									{item.children?.map((child) => (
										<TreeRow
											key={child.id}
											item={child}
											depth={depth + 1}
											ancestorIds={nextAncestorIds}
											maps={maps}
											selectedIds={selectedIds}
											expandedIds={expandedIds}
											singleSelect={singleSelect}
											showCheckboxes={showCheckboxes}
											showInfo={showInfo}
											iconMap={iconMap}
											menuItems={menuItems}
											getIcon={getIcon}
											onRowClick={onRowClick}
											onToggleExpand={onToggleExpand}
											onCheckChange={onCheckChange}
											getSelectedItems={getSelectedItems}
										/>
									))}
								</motion.div>
							</CollapsibleContent>
						)}
					</AnimatePresence>
				</Collapsible>
			)}
		</div>
	);

	// Skip the context-menu wrapper entirely when there are no actions, so the
	// browser's own menu still works.
	if (!menuItems?.length) return row;

	return (
		<ContextMenu>
			<ContextMenuTrigger>{row}</ContextMenuTrigger>
			<ContextMenuContent className="w-64">
				{menuItems.map((menuItem) => (
					<ContextMenuItem
						key={menuItem.id}
						onClick={() => {
							const items = selectedIds.has(item.id) ? getSelectedItems() : [item];
							menuItem.action(items);
						}}
					>
						{menuItem.icon && <span className="mr-2 h-4 w-4">{menuItem.icon}</span>}
						{menuItem.label}
					</ContextMenuItem>
				))}
			</ContextMenuContent>
		</ContextMenu>
	);
};

export const TreeExplorer: React.FC<TreeExplorerProps> = ({
	className,
	data,
	showExpandAll = true,
	showCheckboxes = false,
	showInfo = true,
	searchPlaceholder,
	selectionText,
	singleSelect = false,
	enableDragSelect = false,
	compact = false,
	checkboxLabels,
	getIcon,
	onSelectionChange,
	onCheckChange,
	iconMap,
	menuItems,
}) => {
	const { t } = useTranslation();
	const [expandedIds, setExpandedIds] = React.useState<Set<string>>(new Set());
	const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
	const [searchQuery, setSearchQuery] = React.useState('');
	const [isDragging, setIsDragging] = React.useState(false);
	const [dragStart, setDragStart] = React.useState<number | null>(null);
	const [dragStartPosition, setDragStartPosition] = React.useState<{
		x: number;
		y: number;
	} | null>(null);

	const dragRef = React.useRef<HTMLDivElement>(null);
	const treeRef = React.useRef<HTMLDivElement>(null);
	const lastSelectedId = React.useRef<string | null>(null);

	const maps = React.useMemo(() => buildMaps(data), [data]);

	// Filter the tree to matches while keeping their ancestors, so a result is
	// never shown stripped of the folders it lives in.
	const { filteredData, searchExpandedIds } = React.useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) {
			return { filteredData: data, searchExpandedIds: new Set<string>() };
		}
		const newExpanded = new Set<string>();
		// Both walks carry a `seen` set: a cyclic children graph would otherwise
		// recurse until the stack overflows.
		const matches = (
			item: TreeExplorerItem,
			seen: ReadonlySet<string> = new Set(),
		): boolean => {
			if (item.name.toLowerCase().includes(q)) return true;
			if (seen.has(item.id)) return false;
			const nextSeen = new Set(seen).add(item.id);
			return item.children?.some((c) => matches(c, nextSeen)) ?? false;
		};

		const filter = (
			items: TreeExplorerItem[],
			seen: ReadonlySet<string> = new Set(),
		): TreeExplorerItem[] =>
			items.flatMap<TreeExplorerItem>((item) => {
				if (!item.children || seen.has(item.id)) {
					return matches(item, seen) ? [{ ...item, children: undefined }] : [];
				}
				const children = filter(item.children, new Set(seen).add(item.id));
				if (children.length > 0 || item.name.toLowerCase().includes(q)) {
					newExpanded.add(item.id);
					return [{ ...item, children }];
				}
				return [];
			});

		return { filteredData: filter(data), searchExpandedIds: newExpanded };
	}, [data, searchQuery]);

	React.useEffect(() => {
		if (searchQuery.trim()) {
			setExpandedIds((prev) => new Set([...prev, ...searchExpandedIds]));
		}
	}, [searchExpandedIds, searchQuery]);

	const getSelectedItems = React.useCallback((): TreeExplorerItem[] => {
		const out: TreeExplorerItem[] = [];
		for (const id of selectedIds) {
			const item = maps.byId.get(id);
			if (item) out.push(item);
		}
		return out;
	}, [selectedIds, maps]);

	// Drop parents whose children are also selected, so a bulk action doesn't
	// apply twice to the same subtree.
	const getEffectiveSelectedItems = React.useCallback((): TreeExplorerItem[] => {
		const items = getSelectedItems();
		const ids = new Set(items.map((i) => i.id));
		return items.filter(
			(item) => !item.children?.some((child) => ids.has(child.id)),
		);
	}, [getSelectedItems]);

	React.useEffect(() => {
		onSelectionChange?.(getSelectedItems());
	}, [onSelectionChange, getSelectedItems]);

	// Clear selection when clicking outside, but ignore clicks landing in a
	// portalled menu/popover (they are not DOM children of the tree).
	React.useEffect(() => {
		const handleClickAway = (e: MouseEvent) => {
			const target = e.target as Element | null;
			if (!target) return;
			const inside =
				treeRef.current?.contains(target) ||
				target.closest('[role="menu"]') ||
				target.closest('[data-radix-popper-content-wrapper]');
			if (!inside) {
				setSelectedIds(new Set());
				lastSelectedId.current = null;
			}
		};
		document.addEventListener('mousedown', handleClickAway);
		return () => document.removeEventListener('mousedown', handleClickAway);
	}, []);

	const handleToggleExpand = React.useCallback((id: string, open: boolean) => {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (open) next.add(id);
			else next.delete(id);
			return next;
		});
	}, []);

	const collectFolderIds = React.useCallback((items: TreeExplorerItem[]) => {
		const ids: string[] = [];
		const walk = (list: TreeExplorerItem[], seen: Set<string>) => {
			for (const item of list) {
				if (!item.children || seen.has(item.id)) continue;
				ids.push(item.id);
				walk(item.children, new Set(seen).add(item.id));
			}
		};
		walk(items, new Set());
		return ids;
	}, []);

	const handleRowClick = React.useCallback(
		(item: TreeExplorerItem, e: React.MouseEvent) => {
			e.stopPropagation();

			const isRange = !singleSelect && e.shiftKey && !!lastSelectedId.current;
			const isToggle = !singleSelect && (e.ctrlKey || e.metaKey);

			// Plain click on a folder expands/collapses it. Upstream only did this
			// when the folder was ALREADY selected, so opening one took two clicks.
			// Expansion is applied here rather than inside the setState updater,
			// which must stay side-effect free (it runs twice under StrictMode).
			if (item.children && !isRange && !isToggle) {
				handleToggleExpand(item.id, !expandedIds.has(item.id));
			}

			if (singleSelect) {
				setSelectedIds(new Set([item.id]));
				lastSelectedId.current = item.id;
				return;
			}

			setSelectedIds((prev) => {
				const next = new Set(prev);
				if (isRange) {
					// Range over rows currently in the DOM (respects collapse state).
					const rows = Array.from(
						document.querySelectorAll('[data-tree-item]'),
					) as HTMLElement[];
					const from = rows.findIndex(
						(el) => el.getAttribute('data-id') === lastSelectedId.current,
					);
					const to = rows.findIndex((el) => el.getAttribute('data-id') === item.id);
					if (from !== -1 && to !== -1) {
						for (const el of rows.slice(Math.min(from, to), Math.max(from, to) + 1)) {
							const id = el.getAttribute('data-id');
							if (id) next.add(id);
						}
						return next;
					}
				}
				if (isToggle) {
					if (next.has(item.id)) next.delete(item.id);
					else next.add(item.id);
					return next;
				}
				return new Set([item.id]);
			});
			lastSelectedId.current = item.id;
		},
		[singleSelect, expandedIds, handleToggleExpand],
	);

	const handleMouseDown = React.useCallback(
		(e: React.MouseEvent) => {
			if (!enableDragSelect) return;
			if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
			setDragStartPosition({ x: e.clientX, y: e.clientY });
		},
		[enableDragSelect],
	);

	const handleMouseMove = React.useCallback(
		(e: React.MouseEvent) => {
			if (!enableDragSelect || !dragStartPosition) return;
			if (!(e.buttons & 1)) {
				setIsDragging(false);
				setDragStart(null);
				setDragStartPosition(null);
				return;
			}
			const dx = e.clientX - dragStartPosition.x;
			const dy = e.clientY - dragStartPosition.y;
			if (!isDragging) {
				if (Math.hypot(dx, dy) <= DRAG_THRESHOLD) return;
				setIsDragging(true);
				setDragStart(dragStartPosition.y);
				if (!e.shiftKey && !e.ctrlKey) setSelectedIds(new Set());
				return;
			}
			if (!dragRef.current) return;

			const top = Math.min(dragStart ?? 0, e.clientY);
			const bottom = Math.max(dragStart ?? 0, e.clientY);
			const rows = Array.from(
				dragRef.current.querySelectorAll('[data-tree-item]'),
			) as HTMLElement[];

			setSelectedIds((prev) => {
				const next = new Set(e.shiftKey || e.ctrlKey ? prev : []);
				for (const el of rows) {
					const rect = el.getBoundingClientRect();
					if (rect.bottom >= top && rect.top <= bottom) {
						const id = el.getAttribute('data-id');
						if (id) next.add(id);
					}
				}
				return next;
			});
		},
		[enableDragSelect, dragStartPosition, isDragging, dragStart],
	);

	React.useEffect(() => {
		if (!isDragging) return;
		const stop = () => {
			setIsDragging(false);
			setDragStart(null);
			setDragStartPosition(null);
		};
		document.addEventListener('mouseup', stop);
		document.addEventListener('mouseleave', stop);
		return () => {
			document.removeEventListener('mouseup', stop);
			document.removeEventListener('mouseleave', stop);
		};
	}, [isDragging]);

	const applyCheckToSelection = (checked: boolean) => {
		for (const item of getEffectiveSelectedItems()) {
			for (const node of collectDescendants(item)) onCheckChange?.(node, checked);
		}
	};

	return (
		<div ref={treeRef} className="flex flex-col gap-2">
			<AnimatePresence mode="wait">
				{selectedIds.size > 0 ? (
					<motion.div
						key="selection-bar"
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 20 }}
						className="flex h-10 items-center justify-between gap-2"
					>
						<button
							type="button"
							className="flex items-center gap-1 text-sm font-medium"
							onClick={() => {
								setSelectedIds(new Set());
								lastSelectedId.current = null;
							}}
						>
							<X className="h-4 w-4" />
							{selectedIds.size} {selectionText ?? t('tanlandi')}
						</button>

						{showCheckboxes && (
							<div className="flex gap-2">
								<Button
									variant="ghost"
									size="sm"
									onClick={() => applyCheckToSelection(true)}
								>
									{checkboxLabels?.check ?? t('Belgilash')}
								</Button>
								<Button
									variant="ghost"
									size="sm"
									onClick={() => applyCheckToSelection(false)}
								>
									{checkboxLabels?.uncheck ?? t('Belgini olib tashlash')}
								</Button>
							</div>
						)}
					</motion.div>
				) : (
					<motion.div
						key="search-bar"
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 20 }}
						className="flex h-10 items-center gap-2"
					>
						<div className="relative flex-1">
							<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								placeholder={searchPlaceholder ?? t('Qidirish')}
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className={cn(
									'h-10 pl-9',
									// Inside a popover the input's own border + 2px focus ring
									// stack against the panel border and read as a heavy blue
									// double outline. Flatten it into a plain header row.
									compact &&
										'h-9 rounded-none border-0 border-b bg-transparent shadow-none focus-visible:border-b focus-visible:ring-0',
								)}
							/>
						</div>
						{showExpandAll && (
							<div className="flex shrink-0 gap-2">
								<Button
									variant="ghost"
									size="sm"
									className={cn('h-10 px-2', compact && 'h-9 px-1.5')}
									title={t('Hammasini ochish')}
									onClick={() => setExpandedIds(new Set(collectFolderIds(data)))}
								>
									<ChevronDown className={cn('h-4 w-4', !compact && 'mr-1')} />
									{/* Uzbek/Russian labels are long; in a popover they wrap the
									    header onto two lines, so show icon-only there. */}
									{!compact && t('Hammasini ochish')}
								</Button>
								<Button
									variant="ghost"
									size="sm"
									className={cn('h-10 px-2', compact && 'h-9 px-1.5')}
									title={t('Hammasini yopish')}
									onClick={() => setExpandedIds(new Set())}
								>
									<ChevronRight className={cn('h-4 w-4', !compact && 'mr-1')} />
									{!compact && t('Hammasini yopish')}
								</Button>
							</div>
						)}
					</motion.div>
				)}
			</AnimatePresence>

			<div
				ref={dragRef}
				className={cn('relative select-none rounded-lg bg-card', className)}
				onMouseDown={handleMouseDown}
				onMouseMove={handleMouseMove}
			>
				{filteredData.length === 0 ? (
					<div className="py-6 text-center text-sm text-muted-foreground">
						{t('Natija topilmadi')}
					</div>
				) : (
					filteredData.map((item) => (
						<TreeRow
							key={item.id}
							item={item}
							depth={0}
							ancestorIds={EMPTY_ANCESTORS}
							maps={maps}
							selectedIds={selectedIds}
							expandedIds={expandedIds}
							singleSelect={singleSelect}
							showCheckboxes={showCheckboxes}
							showInfo={showInfo}
							iconMap={iconMap}
							menuItems={menuItems}
							getIcon={getIcon}
							onRowClick={handleRowClick}
							onToggleExpand={handleToggleExpand}
							onCheckChange={onCheckChange}
							getSelectedItems={getSelectedItems}
						/>
					))
				)}
			</div>
		</div>
	);
};

TreeExplorer.displayName = 'TreeExplorer';

export { getCheckState as getTreeExplorerCheckState };
