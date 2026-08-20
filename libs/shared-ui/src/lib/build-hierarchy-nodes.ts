import type { TreeSelectNode } from '../ui/tree-select';

/** Minimal shape shared by test folders and vocabulary decks. */
export interface HierarchicalRecord {
	id: string;
	name: string;
	_count?: Record<string, unknown>;
}

export interface BuildTreeOptions<T extends HierarchicalRecord> {
	/** Reads the parent id off a record (e.g. `parent_folder_id`). */
	getParentId: (item: T) => string | undefined | null;
	/** Optional trailing muted text, e.g. "12 tests". */
	getMeta?: (item: T) => string | undefined;
	icon?: TreeSelectNode['icon'];
}

/**
 * Turn a flat list of parent-linked records into TreeSelect nodes.
 *
 * Used by pickers whose value IS the folder/deck, so every node stays
 * selectable — unlike the test picker, where folders are context for a leaf.
 *
 * Two data hazards this handles, because both come from nullable DB columns
 * with nothing enforcing a sane shape:
 *   - a parent id pointing outside the fetched set (e.g. filtered by subject):
 *     the record is promoted to a root instead of vanishing from the tree
 *   - a cyclic parent chain: the cycle is broken rather than recursing forever
 */
export function buildHierarchyNodes<T extends HierarchicalRecord>(
	items: readonly T[] | undefined,
	options: BuildTreeOptions<T>,
): TreeSelectNode[] {
	if (!items?.length) return [];
	const { getParentId, getMeta, icon } = options;

	const ids = new Set(items.map((i) => i.id));
	const childrenOf = new Map<string, T[]>();
	const roots: T[] = [];

	for (const item of items) {
		const parentId = getParentId(item);
		// Self-parenting is a 1-node cycle; treat it as a root.
		const hasVisibleParent =
			!!parentId && parentId !== item.id && ids.has(parentId);
		if (hasVisibleParent) {
			const bucket = childrenOf.get(parentId as string);
			if (bucket) bucket.push(item);
			else childrenOf.set(parentId as string, [item]);
		} else {
			roots.push(item);
		}
	}

	const build = (item: T, seen: ReadonlySet<string>): TreeSelectNode => {
		const nextSeen = new Set(seen).add(item.id);
		const children = (childrenOf.get(item.id) ?? [])
			.filter((child) => !nextSeen.has(child.id))
			.map((child) => build(child, nextSeen));
		return {
			id: item.id,
			name: item.name,
			icon,
			meta: getMeta?.(item),
			children: children.length ? children : undefined,
		};
	};

	const nodes = roots.map((item) => build(item, new Set()));

	// A cycle among non-roots would leave its members unreachable; surface them
	// at the top level so a bad row can still be seen and fixed.
	const seenIds = new Set<string>();
	const collect = (node: TreeSelectNode) => {
		seenIds.add(node.id);
		for (const child of node.children ?? []) collect(child);
	};
	for (const node of nodes) collect(node);

	for (const item of items) {
		if (!seenIds.has(item.id)) {
			nodes.push(build(item, new Set()));
			collect(nodes[nodes.length - 1]);
		}
	}

	return nodes;
}
