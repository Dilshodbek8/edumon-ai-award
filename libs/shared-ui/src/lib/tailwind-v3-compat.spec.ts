import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * This project is on Tailwind v3. Several v4-only syntaxes compile to NOTHING
 * in v3 — no error, no warning, just a class that silently does nothing. That
 * is exactly how the TreeSelect popover shipped ignoring its trigger width:
 * `w-(--radix-popover-trigger-width)` is v4 syntax and never produced a rule.
 *
 * jsdom loads no CSS, so no rendering test can catch this. Scanning the source
 * is the only cheap guard.
 */

const V4_ONLY_PATTERNS: { pattern: RegExp; hint: string }[] = [
	{
		// w-(--var) / origin-(--var) / max-h-(--var): v3 needs the [var(--x)] form
		pattern:
			/\b(?:w|h|min-w|min-h|max-w|max-h|origin|size|translate-x|translate-y)-\(--[a-z-]+\)/,
		hint: 'use w-[var(--x)] instead of w-(--x) on Tailwind v3',
	},
	{
		pattern: /\boutline-hidden\b/,
		hint:
			'outline-hidden is v4 and compiles to nothing on v3, leaving the browser default focus ring; use outline-none',
	},
];

/**
 * `shadow-xs` is also v4-only, but it appears in ~12 pre-existing components
 * (button, input, textarea, …). Losing a subtle shadow is cosmetic and does
 * not break behaviour, so it is reported separately rather than failing the
 * build — unlike a dead width or a missing focus reset, which visibly break
 * a component.
 */
const COSMETIC_PATTERN = /\bshadow-xs\b/;

const ROOT = path.resolve(__dirname, '..');

const collectTsx = (dir: string): string[] =>
	fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) return collectTsx(full);
		return entry.isFile() && /\.tsx$/.test(entry.name) ? [full] : [];
	});

describe('Tailwind v3 compatibility', () => {
	it('has no v4-only class syntax anywhere in the UI kit', () => {
		// Whole kit, not just the tree pickers: `outline-hidden` was dead in
		// command/popover/select/editable too, which is what left a browser
		// focus ring around the picker's search box.
		const targets = collectTsx(path.join(ROOT, 'ui'));

		expect(targets.length).toBeGreaterThan(0);

		const offenders: string[] = [];
		for (const file of targets) {
			const source = fs.readFileSync(file, 'utf8');
			source.split('\n').forEach((line, i) => {
				// Comments explain the rule; they are not emitted classes.
				const code = line.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '');
				for (const { pattern, hint } of V4_ONLY_PATTERNS) {
					if (pattern.test(code)) {
						offenders.push(
							`${path.relative(ROOT, file)}:${i + 1} — ${hint}\n    ${line.trim()}`,
						);
					}
				}
			});
		}

		expect(offenders.join('\n')).toBe('');
	});

	it('reports (without failing) the cosmetic shadow-xs backlog', () => {
		const targets = collectTsx(path.join(ROOT, 'ui'));
		const hits = targets.filter((file) =>
			COSMETIC_PATTERN.test(fs.readFileSync(file, 'utf8')),
		);
		// Documents the known backlog so a future Tailwind upgrade can clear it;
		// it must not grow silently past what exists today.
		expect(hits.length).toBeLessThanOrEqual(12);
	});
});
