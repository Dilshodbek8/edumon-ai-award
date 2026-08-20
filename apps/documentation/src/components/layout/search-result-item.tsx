import { cn } from '@esm-front/shared-ui';
import { CornerDownLeft, FileText, Hash } from 'lucide-react';
import type { ReactNode } from 'react';
import {
	type DocumentationResult,
	foldWithMap,
	normalizeForSearch,
} from './use-search-handler';

interface SearchResultItemProps {
	result: DocumentationResult;
	query: string;
	isActive: boolean;
	onSelect: (result: DocumentationResult) => void;
	onHover: () => void;
}

/**
 * Marks every occurrence of the query words in a string.
 *
 * Matching runs on the folded form (apostrophes removed) while the original
 * characters are what gets rendered — so typing `oqituvchi` still highlights
 * inside `o'qituvchi`. `foldWithMap` supplies the index map back to the source
 * string, which is what keeps the mark on the matched word.
 */
export function highlight(text: string, query: string): ReactNode {
	const tokens = normalizeForSearch(query).split(' ').filter(Boolean);
	if (!tokens.length || !text) return text;

	const { folded, map } = foldWithMap(text);

	const ranges: Array<[number, number]> = [];
	for (const token of tokens) {
		let from = folded.indexOf(token);
		while (from !== -1) {
			const start = map[from];
			const end = map[from + token.length - 1];
			if (start !== undefined && end !== undefined) ranges.push([start, end + 1]);
			from = folded.indexOf(token, from + token.length);
		}
	}

	if (!ranges.length) return text;

	ranges.sort((a, b) => a[0] - b[0]);
	const merged: Array<[number, number]> = [];
	for (const range of ranges) {
		const last = merged[merged.length - 1];
		if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
		else merged.push([range[0], range[1]]);
	}

	const parts: ReactNode[] = [];
	let at = 0;
	merged.forEach(([start, end], index) => {
		if (start > at) parts.push(text.slice(at, start));
		parts.push(
			<mark key={`${start}-${index}`} className="docs-mark">
				{text.slice(start, end)}
			</mark>,
		);
		at = end;
	});
	if (at < text.length) parts.push(text.slice(at));

	return parts;
}

function SearchResultItem({
	result,
	query,
	isActive,
	onSelect,
	onHover,
}: SearchResultItemProps) {
	return (
		<button
			type="button"
			id={`docs-search-option-${result.id}`}
			role="option"
			aria-selected={isActive}
			onMouseMove={onHover}
			onClick={() => onSelect(result)}
			className={cn(
				'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors sm:px-5',
				isActive ? 'bg-accent' : 'bg-transparent',
			)}
		>
			<span
				className={cn(
					'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border',
					isActive ? 'border-primary/30 bg-primary/10' : 'border-border',
				)}
			>
				{result.heading ? (
					<Hash className="h-3.5 w-3.5 text-muted-foreground" />
				) : (
					<FileText className="h-3.5 w-3.5 text-muted-foreground" />
				)}
			</span>

			<span className="min-w-0 flex-1">
				{result.trail && (
					<span className="docs-eyebrow block truncate">{result.trail}</span>
				)}
				<span className="mt-0.5 block truncate text-sm font-medium text-foreground">
					{highlight(result.title, query)}
				</span>
				{result.heading && (
					<span className="mt-0.5 block truncate text-xs text-muted-foreground">
						{highlight(result.heading, query)}
					</span>
				)}
				{result.snippet && (
					<span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
						{highlight(result.snippet, query)}
					</span>
				)}
			</span>

			{isActive && (
				<CornerDownLeft className="mt-1.5 hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:block" />
			)}
		</button>
	);
}

export default SearchResultItem;
