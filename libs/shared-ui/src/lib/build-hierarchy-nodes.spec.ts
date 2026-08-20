import { describe, expect, it } from 'vitest';
import { buildHierarchyNodes } from './build-hierarchy-nodes';

interface Folder {
	id: string;
	name: string;
	parent_folder_id?: string;
	_count?: { tests: number };
}

const build = (items: Folder[]) =>
	buildHierarchyNodes(items, {
		getParentId: (f) => f.parent_folder_id,
		getMeta: (f) =>
			f._count?.tests !== undefined ? `${f._count.tests}` : undefined,
	});

const ids = (nodes: ReturnType<typeof build>): string[] =>
	nodes.flatMap((n) => [n.id, ...ids(n.children ?? [])]);

describe('buildHierarchyNodes', () => {
	it('returns an empty array for missing or empty input', () => {
		expect(build([])).toEqual([]);
		expect(
			buildHierarchyNodes(undefined, { getParentId: () => undefined }),
		).toEqual([]);
	});

	it('nests children under their parent', () => {
		const nodes = build([
			{ id: 'root', name: 'Root' },
			{ id: 'child', name: 'Child', parent_folder_id: 'root' },
			{ id: 'grand', name: 'Grand', parent_folder_id: 'child' },
		]);

		expect(nodes).toHaveLength(1);
		expect(nodes[0].id).toBe('root');
		expect(nodes[0].children?.[0].id).toBe('child');
		expect(nodes[0].children?.[0].children?.[0].id).toBe('grand');
	});

	it('keeps every node selectable, since the folder itself is the value', () => {
		const nodes = build([
			{ id: 'root', name: 'Root' },
			{ id: 'child', name: 'Child', parent_folder_id: 'root' },
		]);
		expect(nodes[0].selectable).not.toBe(false);
		expect(nodes[0].children?.[0].selectable).not.toBe(false);
	});

	it('promotes a record whose parent is outside the fetched set', () => {
		// e.g. the list is filtered by subject and the parent belongs to another.
		const nodes = build([
			{ id: 'orphan', name: 'Orphan', parent_folder_id: 'missing' },
		]);
		expect(nodes.map((n) => n.id)).toEqual(['orphan']);
	});

	it('exposes meta when provided and omits it otherwise', () => {
		const nodes = build([{ id: 'a', name: 'A', _count: { tests: 12 } }]);
		expect(nodes[0].meta).toBe('12');
		expect(build([{ id: 'b', name: 'B' }])[0].meta).toBeUndefined();
	});

	it('treats a self-parenting row as a root instead of hanging', () => {
		const nodes = build([{ id: 'a', name: 'A', parent_folder_id: 'a' }]);
		expect(nodes.map((n) => n.id)).toEqual(['a']);
	});

	it('breaks a two-node cycle and still surfaces both records', () => {
		const nodes = build([
			{ id: 'a', name: 'A', parent_folder_id: 'b' },
			{ id: 'b', name: 'B', parent_folder_id: 'a' },
		]);
		// Neither is a natural root, so the cycle must not swallow them.
		expect(ids(nodes).sort()).toContain('a');
		expect(ids(nodes).sort()).toContain('b');
	});

	it('does not duplicate nodes that are reachable normally', () => {
		const nodes = build([
			{ id: 'root', name: 'Root' },
			{ id: 'child', name: 'Child', parent_folder_id: 'root' },
		]);
		expect(ids(nodes)).toEqual(['root', 'child']);
	});

	it('handles a deep chain without overflowing the stack', () => {
		const deep: Folder[] = Array.from({ length: 500 }, (_, i) => ({
			id: `n${i}`,
			name: `N${i}`,
			parent_folder_id: i === 0 ? undefined : `n${i - 1}`,
		}));
		expect(() => build(deep)).not.toThrow();
		expect(ids(build(deep))).toHaveLength(500);
	});
});
