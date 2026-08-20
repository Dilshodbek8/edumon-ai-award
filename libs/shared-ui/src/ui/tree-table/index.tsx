'use client';

import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { cva } from 'class-variance-authority';
import { ChevronRight, GripVertical } from 'lucide-react';
import React, {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { cn } from '../../lib/utils';
import { Skeleton } from '../skeleton';
import type { TreeDataItem, TreeRenderItemParams } from '../tree-view';

// Tree-table specific styling variants
const treeVariants = cva(
	'group hover:before:opacity-100 before:absolute before:rounded-lg before:left-0 before:w-full before:opacity-0 before:h-[2rem] before:-z-10',
);

const selectedTreeVariants = cva('before:opacity-100 text-foreground');

const dragOverVariants = cva('before:opacity-100 text-foreground');

const rowSurfaceClasses =
	'relative cursor-pointer transition-colors hover:bg-muted/50 data-[selected=true]:bg-primary/10 data-[drag-over=true]:bg-primary/5 border-b last:border-b-0';

// Tree-table specific AccordionTrigger with level-based positioning
type AccordionTriggerProps = React.ComponentPropsWithoutRef<
	typeof AccordionPrimitive.Trigger
> & {
	level?: number;
	isSelected?: boolean;
	isDragOver?: boolean;
	isOpen?: boolean;
	enableDragHandle?: boolean;
	setIsHoveringHandle?: (hovering: boolean) => void;
	rowIndex?: number;
};

const AccordionTrigger = React.forwardRef<
	React.ElementRef<typeof AccordionPrimitive.Trigger>,
	AccordionTriggerProps
>(
	(
		{
			className,
			children,
			level = 0,
			isSelected,
			isDragOver,
			isOpen,
			enableDragHandle = false,
			setIsHoveringHandle,
			rowIndex = 0,
			...props
		}: AccordionTriggerProps,
		ref: React.Ref<React.ElementRef<typeof AccordionPrimitive.Trigger>>,
	) => {
		const chevronLeft = (enableDragHandle ? 30 : 10) + level * 20;

		const selectedAttr = isSelected ? 'true' : 'false';
		const dragAttr = isDragOver ? 'true' : 'false';
		const chevronTransform = isOpen
			? 'translateY(-50%) rotate(90deg)'
			: 'translateY(-50%)';

		// Zebra striping
		const isEvenRow = rowIndex % 2 === 0;
		const rowBgClass = isEvenRow ? 'bg-background' : 'bg-layout-background';

		return (
			<AccordionPrimitive.Header style={{ width: '100%', position: 'relative' }}>
				<AccordionPrimitive.Trigger
					ref={ref}
					className={cn(
						`group flex items-center py-2 transition-all ${rowSurfaceClasses}`,
						rowBgClass,
						className,
					)}
					style={{
						width: '100%',
						minWidth: 0,
						overflow: 'hidden',
						paddingLeft: 0,
						paddingRight: 0,
						position: 'relative',
					}}
					data-selected={selectedAttr}
					data-drag-over={dragAttr}
					{...props}
				>
					{/* Left spacing */}
					<div style={{ width: '10px', flexShrink: 0 }} />
					{/* Drag Handle */}
					{enableDragHandle && (
						<GripVertical
							className="h-4 w-4 shrink-0 cursor-grab active:cursor-grabbing text-muted-foreground"
							style={{
								position: 'absolute',
								left: '10px',
								top: '50%',
								transform: 'translateY(-50%)',
								flexShrink: 0,
								marginRight: '4px',
								pointerEvents: 'auto',
							}}
							onMouseEnter={() => setIsHoveringHandle?.(true)}
							onMouseLeave={() => setIsHoveringHandle?.(false)}
						/>
					)}
					{/* ChevronRight with level-based positioning */}
					<ChevronRight
						className="h-4 w-4 shrink-0 transition-transform duration-200 text-muted-foreground"
						style={{
							position: 'absolute',
							left: `${chevronLeft}px`,
							top: '50%',
							transform: chevronTransform,
							flexShrink: 0,
						}}
					/>
					{/* Content */}
					<div
						style={{
							marginLeft: enableDragHandle ? '60px' : '20px',
							flex: 1,
							minWidth: 0,
							overflow: 'hidden',
						}}
					>
						{children}
					</div>
				</AccordionPrimitive.Trigger>
			</AccordionPrimitive.Header>
		);
	},
);
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const AccordionContent = React.forwardRef<
	React.ElementRef<typeof AccordionPrimitive.Content>,
	React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(
	(
		{
			className,
			children,
			...props
		}: React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>,
		ref: React.Ref<React.ElementRef<typeof AccordionPrimitive.Content>>,
	) => (
		<AccordionPrimitive.Content
			ref={ref}
			className={cn(
				'overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down',
				className,
			)}
			{...props}
		>
			<div className="pb-1 pt-0">{children}</div>
		</AccordionPrimitive.Content>
	),
);
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

const TreeIcon = ({
	item,
	isOpen,
	isSelected,
	defaultIcon,
}: {
	item: TreeDataItem;
	isOpen?: boolean;
	isSelected?: boolean;
	defaultIcon?: React.ComponentType<{ className?: string }>;
}) => {
	let Icon = defaultIcon;
	if (isSelected && item.selectedIcon) {
		Icon = item.selectedIcon;
	} else if (isOpen && item.openIcon) {
		Icon = item.openIcon;
	} else if (item.icon) {
		Icon = item.icon;
	}
	return Icon ? <Icon className="h-4 w-4 shrink-0 mr-2" /> : <></>;
};

const TreeActions = ({
	children,
	isSelected,
}: {
	children: React.ReactNode;
	isSelected: boolean;
}) => {
	return (
		<div
			className={cn(
				isSelected ? 'block' : 'hidden',
				'absolute right-3 group-hover:block',
			)}
		>
			{children}
		</div>
	);
};

// Tree-table specific TreeNode
const TreeNode = ({
	item,
	handleSelectChange,
	expandedItemIds,
	selectedItemId,
	defaultNodeIcon,
	defaultLeafIcon,
	handleDragStart,
	handleDrop,
	draggedItem,
	renderItem,
	level = 0,
	enableDragHandle = false,
	rowIndex = 0,
	rowIndexMap,
}: {
	item: TreeDataItem;
	handleSelectChange: (item: TreeDataItem | undefined) => void;
	expandedItemIds: string[];
	selectedItemId?: string;
	defaultNodeIcon?: React.ComponentType<{ className?: string }>;
	defaultLeafIcon?: React.ComponentType<{ className?: string }>;
	handleDragStart?: (item: TreeDataItem) => void;
	handleDrop?: (item: TreeDataItem) => void;
	draggedItem: TreeDataItem | null;
	renderItem?: (params: TreeRenderItemParams) => React.ReactNode;
	level?: number;
	enableDragHandle?: boolean;
	rowIndex?: number;
	rowIndexMap?: Map<string, number>;
}) => {
	const [value, setValue] = React.useState(
		expandedItemIds.includes(item.id) ? [item.id] : [],
	);
	const [isDragOver, setIsDragOver] = React.useState(false);
	const [isHoveringHandle, setIsHoveringHandle] = React.useState(false);
	const hasChildren = !!item.children?.length;
	const isSelected = selectedItemId === item.id;
	const isOpen = value.includes(item.id);

	const onDragStart = (e: React.DragEvent) => {
		if (enableDragHandle && !isHoveringHandle) {
			e.preventDefault();
			return;
		}
		if (item.draggable === false) {
			e.preventDefault();
			return;
		}
		e.dataTransfer.setData('text/plain', item.id);
		handleDragStart?.(item);
	};

	const onDragOver = (e: React.DragEvent) => {
		if (item.droppable !== false && draggedItem && draggedItem.id !== item.id) {
			e.preventDefault();
			setIsDragOver(true);
		}
	};

	const onDragLeave = () => {
		setIsDragOver(false);
	};

	const onDrop = (e: React.DragEvent) => {
		e.preventDefault();
		setIsDragOver(false);
		handleDrop?.(item);
	};

	return (
		<AccordionPrimitive.Root
			type="multiple"
			value={value}
			onValueChange={(s: string[]) => setValue(s)}
		>
			<AccordionPrimitive.Item value={item.id}>
				<AccordionTrigger
					level={level}
					isSelected={isSelected}
					isDragOver={isDragOver}
					isOpen={isOpen}
					enableDragHandle={enableDragHandle}
					setIsHoveringHandle={setIsHoveringHandle}
					rowIndex={rowIndex}
					className={cn(
						treeVariants(),
						isSelected && selectedTreeVariants(),
						isDragOver && dragOverVariants(),
					)}
					onClick={() => {
						handleSelectChange(item);
						item.onClick?.();
					}}
					draggable={enableDragHandle ? isHoveringHandle : item.draggable !== false}
					onDragStart={onDragStart}
					onDragOver={onDragOver}
					onDragLeave={onDragLeave}
					onDrop={onDrop}
				>
					{renderItem ? (
						renderItem({
							item,
							level,
							isLeaf: false,
							isSelected,
							isOpen,
							hasChildren,
							rowIndex,
						})
					) : (
						<>
							<TreeIcon
								item={item}
								isSelected={isSelected}
								isOpen={isOpen}
								defaultIcon={defaultNodeIcon}
							/>
							<span className="text-sm truncate">{item.name}</span>
							<TreeActions isSelected={isSelected}>{item.actions}</TreeActions>
						</>
					)}
				</AccordionTrigger>
				<AccordionContent className="border-l border-border">
					<TreeItem
						data={item.children ? item.children : item}
						selectedItemId={selectedItemId}
						handleSelectChange={handleSelectChange}
						expandedItemIds={expandedItemIds}
						defaultLeafIcon={defaultLeafIcon}
						defaultNodeIcon={defaultNodeIcon}
						handleDragStart={handleDragStart}
						handleDrop={handleDrop}
						draggedItem={draggedItem}
						renderItem={renderItem}
						level={level + 1}
						enableDragHandle={enableDragHandle}
						rowIndexMap={rowIndexMap}
					/>
				</AccordionContent>
			</AccordionPrimitive.Item>
		</AccordionPrimitive.Root>
	);
};

// Tree-table specific TreeLeaf
type TreeLeafProps = React.HTMLAttributes<HTMLDivElement> & {
	item: TreeDataItem;
	level: number;
	selectedItemId?: string;
	handleSelectChange: (item: TreeDataItem | undefined) => void;
	defaultLeafIcon?: React.ComponentType<{ className?: string }>;
	handleDragStart?: (item: TreeDataItem) => void;
	handleDrop?: (item: TreeDataItem) => void;
	draggedItem: TreeDataItem | null;
	renderItem?: (params: TreeRenderItemParams) => React.ReactNode;
	enableDragHandle?: boolean;
	rowIndex?: number;
};

const TreeLeaf = React.forwardRef<HTMLDivElement, TreeLeafProps>(
	(
		{
			className,
			item,
			level,
			selectedItemId,
			handleSelectChange,
			defaultLeafIcon,
			handleDragStart,
			handleDrop,
			draggedItem,
			renderItem,
			enableDragHandle = false,
			rowIndex = 0,
			...props
		}: TreeLeafProps,
		ref: React.Ref<HTMLDivElement>,
	) => {
		const [isDragOver, setIsDragOver] = React.useState(false);
		const [isHoveringHandle, setIsHoveringHandle] = React.useState(false);
		const isSelected = selectedItemId === item.id;
		const dataSelected = isSelected ? 'true' : 'false';
		const dataDragOver = isDragOver ? 'true' : 'false';

		// Zebra striping
		const isEvenRow = rowIndex % 2 === 0;
		const rowBgClass = isEvenRow ? 'bg-background' : 'bg-layout-background';

		const onDragStart = (e: React.DragEvent) => {
			if (enableDragHandle && !isHoveringHandle) {
				e.preventDefault();
				return;
			}
			if (item.draggable === false || item.disabled) {
				e.preventDefault();
				return;
			}
			e.dataTransfer.setData('text/plain', item.id);
			handleDragStart?.(item);
		};

		const onDragOver = (e: React.DragEvent) => {
			if (
				item.droppable !== false &&
				!item.disabled &&
				draggedItem &&
				draggedItem.id !== item.id
			) {
				e.preventDefault();
				setIsDragOver(true);
			}
		};

		const onDragLeave = () => {
			setIsDragOver(false);
		};

		const onDrop = (e: React.DragEvent) => {
			if (item.disabled) return;
			e.preventDefault();
			setIsDragOver(false);
			handleDrop?.(item);
		};

		return (
			<div
				ref={ref}
				className={cn(
					`flex text-left items-center py-2 before:right-1 ${rowSurfaceClasses}`,
					treeVariants(),
					rowBgClass,
					className,
					isSelected && selectedTreeVariants(),
					isDragOver && dragOverVariants(),
					item.disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
				)}
				style={{
					width: '100%',
					minWidth: 0,
					paddingLeft: 0,
					paddingRight: 0,
					position: 'relative',
				}}
				data-selected={dataSelected}
				data-drag-over={dataDragOver}
				onClick={() => {
					if (item.disabled) return;
					handleSelectChange(item);
					item.onClick?.();
				}}
				draggable={
					enableDragHandle
						? isHoveringHandle
						: item.draggable !== false && !item.disabled
				}
				onDragStart={onDragStart}
				onDragOver={onDragOver}
				onDragLeave={onDragLeave}
				onDrop={onDrop}
				{...props}
			>
				{/* Left spacing */}
				<div style={{ width: '10px', flexShrink: 0 }} />
				{/* Drag Handle */}
				{enableDragHandle && (
					<GripVertical
						className="h-4 w-4 shrink-0 cursor-grab active:cursor-grabbing text-muted-foreground"
						style={{
							position: 'absolute',
							left: '10px',
							top: '50%',
							transform: 'translateY(-50%)',
							flexShrink: 0,
							marginRight: '4px',
							pointerEvents: 'auto',
						}}
						onMouseEnter={() => setIsHoveringHandle(true)}
						onMouseLeave={() => setIsHoveringHandle(false)}
					/>
				)}
				{renderItem ? (
					<>
						{/* Placeholder for ChevronRight alignment */}
						<div
							style={{
								width: enableDragHandle ? '60px' : '20px',
								flexShrink: 0,
							}}
						/>
						{/* Content */}
						<div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
							{renderItem({
								item,
								level,
								isLeaf: true,
								isSelected,
								hasChildren: false,
							})}
						</div>
					</>
				) : (
					<>
						<TreeIcon
							item={item}
							isSelected={isSelected}
							defaultIcon={defaultLeafIcon}
						/>
						<span className="flex-grow text-sm truncate">{item.name}</span>
						<TreeActions isSelected={isSelected && !item.disabled}>
							{item.actions}
						</TreeActions>
					</>
				)}
			</div>
		);
	},
);
TreeLeaf.displayName = 'TreeLeaf';

// Tree-table specific TreeItem
type TreeItemProps = {
	data: TreeDataItem[] | TreeDataItem;
	selectedItemId?: string;
	handleSelectChange: (item: TreeDataItem | undefined) => void;
	expandedItemIds: string[];
	defaultNodeIcon?: React.ComponentType<{ className?: string }>;
	defaultLeafIcon?: React.ComponentType<{ className?: string }>;
	handleDragStart?: (item: TreeDataItem) => void;
	handleDrop?: (item: TreeDataItem) => void;
	draggedItem: TreeDataItem | null;
	renderItem?: (params: TreeRenderItemParams) => React.ReactNode;
	level?: number;
	className?: string;
	enableDragHandle?: boolean;
	rowIndexMap?: Map<string, number>;
};

const TreeItem = React.forwardRef<HTMLDivElement, TreeItemProps>(
	(
		{
			className,
			data,
			selectedItemId,
			handleSelectChange,
			expandedItemIds,
			defaultNodeIcon,
			defaultLeafIcon,
			handleDragStart,
			handleDrop,
			draggedItem,
			renderItem,
			level,
			enableDragHandle,
			rowIndexMap,
			...props
		}: TreeItemProps,
		ref: React.Ref<HTMLDivElement>,
	) => {
		const items = Array.isArray(data) ? data : [data];
		return (
			<div ref={ref} role="tree" className={className} {...props}>
				<ul>
					{items.map((item: TreeDataItem) => (
						<li key={item.id}>
							{item.children ? (
								<TreeNode
									item={item}
									level={level ?? 0}
									selectedItemId={selectedItemId}
									expandedItemIds={expandedItemIds}
									handleSelectChange={handleSelectChange}
									defaultNodeIcon={defaultNodeIcon}
									defaultLeafIcon={defaultLeafIcon}
									handleDragStart={handleDragStart}
									handleDrop={handleDrop}
									draggedItem={draggedItem}
									renderItem={renderItem}
									enableDragHandle={enableDragHandle}
									rowIndex={rowIndexMap?.get(item.id) ?? 0}
									rowIndexMap={rowIndexMap}
								/>
							) : (
								<TreeLeaf
									item={item}
									level={level ?? 0}
									selectedItemId={selectedItemId}
									handleSelectChange={handleSelectChange}
									defaultLeafIcon={defaultLeafIcon}
									handleDragStart={handleDragStart}
									handleDrop={handleDrop}
									draggedItem={draggedItem}
									renderItem={renderItem}
									enableDragHandle={enableDragHandle}
									rowIndex={rowIndexMap?.get(item.id) ?? 0}
								/>
							)}
						</li>
					))}
				</ul>
			</div>
		);
	},
);
TreeItem.displayName = 'TreeItem';

// Tree-table specific TreeView
type TreeViewProps = React.HTMLAttributes<HTMLDivElement> & {
	data: TreeDataItem[] | TreeDataItem;
	initialSelectedItemId?: string;
	onSelectChange?: (item: TreeDataItem | undefined) => void;
	expandAll?: boolean;
	defaultNodeIcon?: React.ComponentType<{ className?: string }>;
	defaultLeafIcon?: React.ComponentType<{ className?: string }>;
	onDocumentDrag?: (sourceItem: TreeDataItem, targetItem: TreeDataItem) => void;
	renderItem?: (params: TreeRenderItemParams) => React.ReactNode;
	enableDragHandle?: boolean;
	rowIndexMap?: Map<string, number>;
};

const TreeTableView = React.forwardRef<HTMLDivElement, TreeViewProps>(
	(
		{
			data,
			initialSelectedItemId,
			onSelectChange,
			expandAll,
			defaultLeafIcon,
			defaultNodeIcon,
			className,
			onDocumentDrag,
			renderItem,
			enableDragHandle = false,
			rowIndexMap,
			...props
		}: TreeViewProps,
		ref: React.Ref<HTMLDivElement>,
	) => {
		const [selectedItemId, setSelectedItemId] = React.useState<
			string | undefined
		>(initialSelectedItemId);

		const [draggedItem, setDraggedItem] = React.useState<TreeDataItem | null>(
			null,
		);

		const handleSelectChange = React.useCallback(
			(item: TreeDataItem | undefined) => {
				setSelectedItemId(item?.id);
				if (onSelectChange) {
					onSelectChange(item);
				}
			},
			[onSelectChange],
		);

		const handleDragStart = React.useCallback((item: TreeDataItem) => {
			setDraggedItem(item);
		}, []);

		const handleDrop = React.useCallback(
			(targetItem: TreeDataItem) => {
				if (draggedItem && onDocumentDrag && draggedItem.id !== targetItem.id) {
					onDocumentDrag(draggedItem, targetItem);
				}
				setDraggedItem(null);
			},
			[draggedItem, onDocumentDrag],
		);

		const expandedItemIds = React.useMemo(() => {
			if (!initialSelectedItemId) {
				return [] as string[];
			}

			const ids: string[] = [];

			function walkTreeItems(
				items: TreeDataItem[] | TreeDataItem,
				targetId: string,
			) {
				if (Array.isArray(items)) {
					for (let i = 0; i < items.length; i++) {
						ids.push(items[i]!.id);
						if (walkTreeItems(items[i]!, targetId) && !expandAll) {
							return true;
						}
						if (!expandAll) ids.pop();
					}
				} else if (!expandAll && items.id === targetId) {
					return true;
				} else if (items.children) {
					return walkTreeItems(items.children, targetId);
				}
			}

			walkTreeItems(data, initialSelectedItemId);
			return ids;
		}, [data, expandAll, initialSelectedItemId]);

		return (
			<div
				className={cn('overflow-hidden relative', className)}
				style={{ width: '100%', minWidth: 0 }}
			>
				<TreeItem
					data={data}
					ref={ref}
					selectedItemId={selectedItemId}
					handleSelectChange={handleSelectChange}
					expandedItemIds={expandedItemIds}
					defaultLeafIcon={defaultLeafIcon}
					defaultNodeIcon={defaultNodeIcon}
					handleDragStart={handleDragStart}
					handleDrop={handleDrop}
					draggedItem={draggedItem}
					renderItem={renderItem}
					level={0}
					enableDragHandle={enableDragHandle}
					rowIndexMap={rowIndexMap}
					{...props}
				/>
				<div
					className="w-full h-[48px]"
					onDragOver={(e) => {
						if (draggedItem) {
							e.preventDefault();
						}
					}}
					onDrop={(e) => {
						e.preventDefault();
						handleDrop({ id: '', name: 'parent_div' });
					}}
				></div>
			</div>
		);
	},
);
TreeTableView.displayName = 'TreeTableView';

export interface TreeTableItem extends TreeDataItem {
	children?: TreeTableItem[];
	[key: string]: unknown;
}

export interface TreeTableColumn<T extends TreeTableItem = TreeTableItem> {
	key: string;
	label: string;
	width?: number;
	fixed?: 'left' | 'right';
	render?: (item: T, level: number, isSelected: boolean) => React.ReactNode;
}

export type TreeTableProps<T extends TreeTableItem = TreeTableItem> = {
	data: T[];
	columns: TreeTableColumn<T>[];
	enableDragHandle?: boolean;
	isLoading?: boolean;
	onSelectChange?: (item: T | undefined) => void;
	onDocumentDrag?: (sourceItem: T, targetItem: T) => void;
	className?: string;
};

const useIsomorphicLayoutEffect =
	typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const cloneTreeItem = <T extends TreeTableItem>(item: T): T =>
	({
		...item,
		children: item.children
			? item.children.map((child) => cloneTreeItem(child as T))
			: undefined,
	}) as T;

const removeTreeItem = <T extends TreeTableItem>(
	items: T[],
	id: string,
): { updated: T[]; removed?: T } => {
	let removedItem: T | undefined;

	const updatedItems: T[] = [];

	for (const item of items) {
		if (item.id === id) {
			removedItem = item;
			continue;
		}

		let nextChildren = item.children as T[] | undefined;
		if (item.children) {
			const childResult = removeTreeItem(item.children as T[], id);
			if (childResult.removed) {
				removedItem = childResult.removed;
				nextChildren = childResult.updated.length ? childResult.updated : undefined;
			}
		}

		updatedItems.push(
			nextChildren !== item.children
				? ({ ...item, children: nextChildren } as T)
				: item,
		);
	}

	return { updated: updatedItems, removed: removedItem };
};

const insertTreeItem = <T extends TreeTableItem>(
	items: T[],
	targetId: string,
	newItem: T,
): T[] => {
	if (targetId === '') {
		return [...items, newItem];
	}

	let inserted = false;

	const updated = items.map((item) => {
		if (item.id === targetId) {
			inserted = true;
			const children = item.children ? [...item.children, newItem] : [newItem];
			return { ...item, children } as T;
		}

		if (item.children) {
			const updatedChildren = insertTreeItem(
				item.children as T[],
				targetId,
				newItem,
			);
			if (updatedChildren !== item.children) {
				inserted = true;
				return { ...item, children: updatedChildren } as T;
			}
		}

		return item;
	});

	return inserted ? updated : items;
};

export function TreeTable<T extends TreeTableItem = TreeTableItem>({
	data,
	columns,
	enableDragHandle = false,
	isLoading = false,
	onSelectChange,
	onDocumentDrag,
	className,
}: TreeTableProps<T>) {
	const [selectedItem, setSelectedItem] = useState<T | undefined>(undefined);
	const [treeData, setTreeData] = useState<T[]>(data);
	const [columnWidths, setColumnWidths] = useState<number[]>(
		columns.map((col) => col.width ?? 150),
	);
	const [hasUserResized, setHasUserResized] = useState(false);

	useEffect(() => {
		setTreeData(data);
	}, [data]);

	// Build a map from item ID to row index for zebra striping
	const rowIndexMap = useMemo(() => {
		const map = new Map<string, number>();
		let index = 0;
		const traverse = (items: T[]) => {
			for (const item of items) {
				map.set(item.id, index++);
				if (item.children) {
					traverse(item.children as T[]);
				}
			}
		};
		traverse(treeData);
		return map;
	}, [treeData]);

	const containerRef = useRef<HTMLDivElement>(null);
	const [containerWidth, setContainerWidth] = useState(0);
	const [isLayoutReady, setIsLayoutReady] = useState(false);

	const totalWidth = columnWidths.reduce((sum: number, w: number) => sum + w, 0);

	useIsomorphicLayoutEffect(() => {
		const node = containerRef.current;
		if (!node) {
			return;
		}

		const updateWidth = () => {
			const next = node.getBoundingClientRect().width;
			setContainerWidth(next);
			if (!isLayoutReady) {
				setIsLayoutReady(true);
			}
		};

		updateWidth();

		if (typeof ResizeObserver === 'undefined') {
			window.addEventListener('resize', updateWidth);
			return () => window.removeEventListener('resize', updateWidth);
		}

		const observer = new ResizeObserver((entries) => {
			const entry = entries[0];
			if (entry) {
				setContainerWidth(entry.contentRect.width);
				if (!isLayoutReady) {
					setIsLayoutReady(true);
				}
			}
		});

		observer.observe(node);
		return () => observer.disconnect();
	}, [isLayoutReady]);

	const baseContainerWidth = containerWidth || 0;
	const effectiveWidth = useMemo(() => {
		if (!hasUserResized) {
			return Math.max(totalWidth, baseContainerWidth);
		}
		return totalWidth;
	}, [baseContainerWidth, totalWidth, hasUserResized]);

	const displayColumnWidths = useMemo(() => {
		if (hasUserResized) {
			return columnWidths;
		}

		const extraWidth = Math.max(baseContainerWidth - totalWidth, 0);
		if (extraWidth <= 0) {
			return columnWidths;
		}

		// Find columns without explicit width (non-fixed and no width specified)
		const flexibleColumnIndices: number[] = [];
		for (let i = 0; i < columns.length; i++) {
			if (!columns[i]?.fixed && columns[i]?.width === undefined) {
				flexibleColumnIndices.push(i);
			}
		}

		const next = [...columnWidths];

		if (flexibleColumnIndices.length > 0) {
			// Distribute extra width equally among columns without explicit width
			const extraPerColumn = extraWidth / flexibleColumnIndices.length;
			for (const idx of flexibleColumnIndices) {
				next[idx] = next[idx]! + extraPerColumn;
			}
		} else {
			// Fallback: find the last non-fixed column to distribute extra width
			let fillIndex = next.length - 1;
			for (let i = columns.length - 1; i >= 0; i--) {
				if (!columns[i]?.fixed) {
					fillIndex = i;
					break;
				}
			}
			if (fillIndex >= 0) {
				next[fillIndex] = next[fillIndex]! + extraWidth;
			}
		}
		return next;
	}, [columnWidths, baseContainerWidth, totalWidth, hasUserResized, columns]);

	const leftSpacing = 10;
	const chevronSpace = enableDragHandle ? 60 : 20;
	const totalLeftSpacing = leftSpacing + chevronSpace;
	const indentPerLevel = 20;
	const finalDividerInset = 8;

	const firstColumnBodyWidth = Math.max(
		(displayColumnWidths[0] ?? 0) - totalLeftSpacing,
		0,
	);
	const renderItemTotalWidth = Math.max(effectiveWidth - totalLeftSpacing, 0);

	const columnLayoutWidths = useMemo(
		() =>
			displayColumnWidths.map((width: number, index: number) =>
				index === 0 ? Math.max(width - totalLeftSpacing, 0) : width,
			),
		[displayColumnWidths, totalLeftSpacing],
	);

	const gridTemplateColumns = useMemo(
		() => columnLayoutWidths.map((width: number) => `${width}px`).join(' '),
		[columnLayoutWidths],
	);

	const rowStyle = useMemo(
		() =>
			({
				width: `${renderItemTotalWidth}px`,
				minWidth: `${renderItemTotalWidth}px`,
				gridTemplateColumns,
			}) satisfies React.CSSProperties,
		[renderItemTotalWidth, gridTemplateColumns],
	);

	const handleColumnResizeStart = (
		index: number,
		e: React.MouseEvent<HTMLDivElement>,
	) => {
		e.preventDefault();
		e.stopPropagation();

		const startX = e.clientX;
		const initialWidths = hasUserResized ? columnWidths : displayColumnWidths;
		const startWidths = [...initialWidths];
		const minWidth = 80;

		const onMouseMove = (moveEvent: MouseEvent) => {
			const delta = moveEvent.clientX - startX;
			const next = [...startWidths];
			const leftIndex = index;

			let newLeft = startWidths[leftIndex]! + delta;
			if (newLeft < minWidth) {
				newLeft = minWidth;
			}

			next[leftIndex] = newLeft;
			setColumnWidths(next);
			if (index !== columns.length - 1) {
				setHasUserResized(true);
			}
		};

		const onMouseUp = () => {
			window.removeEventListener('mousemove', onMouseMove);
			window.removeEventListener('mouseup', onMouseUp);
		};

		window.addEventListener('mousemove', onMouseMove);
		window.addEventListener('mouseup', onMouseUp);
	};

	const handleDrag = useCallback(
		(sourceItem: TreeDataItem, targetItem: TreeDataItem) => {
			if (sourceItem.id === targetItem.id) {
				return;
			}

			const { updated, removed } = removeTreeItem(treeData, sourceItem.id);
			if (!removed) {
				return;
			}

			const itemToInsert = cloneTreeItem(removed);
			const nextTree = insertTreeItem(updated, targetItem.id, itemToInsert);
			if (nextTree === updated && targetItem.id !== '') {
				setTreeData(insertTreeItem(updated, '', itemToInsert));
			} else {
				setTreeData(nextTree);
			}

			if (onDocumentDrag) {
				onDocumentDrag(sourceItem as T, targetItem as T);
			}
		},
		[treeData, onDocumentDrag],
	);

	const handleSelectChange = useCallback(
		(item: TreeDataItem | undefined) => {
			setSelectedItem(item as T | undefined);
			if (onSelectChange) {
				onSelectChange(item as T | undefined);
			}
		},
		[onSelectChange],
	);

	const renderItem = useCallback(
		({ item, level, isSelected }: TreeRenderItemParams) => {
			const extended = item as T;
			const indentWidth = Math.max(
				Math.min(level * indentPerLevel, Math.max(firstColumnBodyWidth - 12, 0)),
				0,
			);
			const firstCellPaddingLeft = 12 + indentWidth;

			return (
				<div className="grid text-sm group" style={rowStyle}>
					{columns.map((column, colIndex) => {
						const isFixedRight = column.fixed === 'right';
						const fixedStyles: React.CSSProperties = isFixedRight
							? {
									position: 'sticky',
									right: 0,
									zIndex: 1,
								}
							: {};

						if (colIndex === 0) {
							return (
								<div
									key={column.key}
									className="flex items-center p-2 bg-inherit"
									style={{
										paddingLeft: `${firstCellPaddingLeft}px`,
										...fixedStyles,
									}}
								>
									<span className="flex-1 truncate text-left text-sm font-normal">
										{column.render
											? column.render(extended, level, isSelected)
											: ((extended[column.key] as React.ReactNode) ?? '—')}
									</span>
								</div>
							);
						}

						return (
							<div
								key={column.key}
								className={cn(
									'flex items-center p-2 text-left text-sm font-normal overflow-hidden text-ellipsis whitespace-nowrap relative bg-inherit',
								)}
								style={fixedStyles}
							>
								{column.render
									? column.render(extended, level, isSelected)
									: ((extended[column.key] as React.ReactNode) ?? '—')}
								{isFixedRight && (
									<span className="-z-[1] absolute top-0 left-0 h-full w-full bg-inherit shadow-[-20px_0px_27px_-26px_rgba(34,60,80,0.8)] lg:shadow-none" />
								)}
							</div>
						);
					})}
				</div>
			);
		},
		[columns, rowStyle, firstColumnBodyWidth, indentPerLevel],
	);

	return (
		<div ref={containerRef} className={cn('my-2 w-full', className)}>
			<div
				className="rounded-md border overflow-auto"
				style={{
					width: '100%',
					overflowX: isLayoutReady ? 'auto' : 'hidden',
				}}
			>
				<div style={{ minWidth: `${effectiveWidth}px` }}>
					{/* Header - matches DataTable header styling */}
					<div
						className="bg-layout-background border-b"
						style={{
							width: `${effectiveWidth}px`,
							minWidth: `${effectiveWidth}px`,
							position: 'relative',
							display: 'flex',
							alignItems: 'center',
						}}
					>
						<div className="shrink-0" style={{ width: `${leftSpacing}px` }} />
						<div className="shrink-0" style={{ width: `${chevronSpace}px` }} />
						{columns.map((column, index) => {
							const columnWidth = columnLayoutWidths[index] ?? 0;
							const isFixedRight = column.fixed === 'right';
							const fixedStyles: React.CSSProperties = isFixedRight
								? {
										position: 'sticky',
										right: 0,
										zIndex: 2,
									}
								: {};

							return (
								<div
									key={column.key}
									className="relative flex items-center p-2 text-sm font-semibold text-muted-foreground bg-inherit"
									style={{ width: columnWidth, ...fixedStyles }}
								>
									<span className="font-medium">{column.label}</span>
									{(index < columns.length - 1 || index === columns.length - 1) && (
										<div
											className="absolute top-1/2 flex h-8 w-5 -translate-y-1/2 cursor-col-resize items-center justify-center"
											style={{
												right:
													index === columns.length - 1 ? `${finalDividerInset}px` : '-2px',
											}}
											onMouseDown={(e) => handleColumnResizeStart(index, e)}
										>
											<div className="h-4/5 w-px opacity-50 transition-opacity hover:opacity-75 bg-border" />
										</div>
									)}
									{isFixedRight && (
										<span className="-z-[1] absolute top-0 left-0 h-full w-full bg-inherit shadow-[-20px_0px_27px_-26px_rgba(34,60,80,0.8)] lg:shadow-none" />
									)}
								</div>
							);
						})}
					</div>
					{/* Body */}
					<div
						style={{
							width: `${effectiveWidth}px`,
							minWidth: `${effectiveWidth}px`,
						}}
					>
						{isLoading ? (
							<>
								{Array.from({ length: 5 }).map((_, i) => (
									<div key={i} className="border-b px-4 py-3 last:border-b-0">
										<div className="flex gap-4">
											{columns.map((_, j) => (
												<Skeleton key={j} className="h-4 flex-1" />
											))}
										</div>
									</div>
								))}
							</>
						) : (
							<TreeTableView
								data={treeData}
								onSelectChange={handleSelectChange}
								onDocumentDrag={handleDrag}
								renderItem={renderItem}
								enableDragHandle={enableDragHandle}
								rowIndexMap={rowIndexMap}
							/>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}

export { TreeTableView };
