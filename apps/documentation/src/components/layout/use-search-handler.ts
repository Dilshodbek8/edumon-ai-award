import { useDocumentationControllerFindAllContents } from '@esm-front/shared';
import { useTranslationHook } from '@esm-front/shared/hooks';
import type {
	DocsContent,
	IDocumentationMenuHierarchy,
} from '@esm-front/shared/types';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mockDocumentationContent } from '../../mocks/documentation-mocks-content';
import useDocsMenuStore from '../../store/documentation-store';

export interface DocumentationResult {
	id: string;
	title: string;
	/** Group / section titles above the page. */
	trail: string;
	/** The sentence the query was found in, or the page's opening line. */
	snippet: string;
	/** In-page heading the match sits under, when it wasn't in the body. */
	heading?: string;
	slug: string;
	relevance: number;
}

interface IndexedDoc {
	id: string;
	title: string;
	trail: string;
	slug: string;
	headings: string[];
	text: string;
	haystack: {
		title: string;
		trail: string;
		headings: string[];
		/** Body text, folded for matching, with a map back to `text`. */
		folded: string;
		map: number[];
	};
}

const MAX_RESULTS = 12;
const SNIPPET_RADIUS = 90;

/**
 * Folds the ways the same Uzbek word gets typed into one comparable form.
 * `o'qituvchi`, `oʻqituvchi`, `o‘qituvchi` and `oqituvchi` are the same query
 * as far as a reader is concerned, so the apostrophes come out entirely.
 */
export function normalizeForSearch(value: string): string {
	return value
		.toLocaleLowerCase()
		.replace(/[''`´ʻʼ‘’]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

const APOSTROPHES = /[''`´ʻʼ‘’]/;

/**
 * The same folding as `normalizeForSearch`, plus a map from each character of
 * the folded string back to its index in the source.
 *
 * Without the map, an index found in the folded text can't be used to slice the
 * original: folding removes apostrophes and collapses whitespace, so the two
 * strings drift apart by however many characters were dropped before that
 * point — which is what put search highlights a few letters to the right of
 * the word they matched.
 */
export function foldWithMap(text: string): {
	folded: string;
	map: number[];
} {
	let folded = '';
	const map: number[] = [];

	for (let index = 0; index < text.length; index += 1) {
		const char = text[index];
		if (APOSTROPHES.test(char)) continue;

		if (/\s/.test(char)) {
			// Collapse runs of whitespace, and drop it at the start, exactly as
			// `normalizeForSearch`'s `\s+ → ' '` and `trim()` do.
			if (!folded.length || folded.endsWith(' ')) continue;
			map.push(index);
			folded += ' ';
			continue;
		}

		for (const lowered of char.toLocaleLowerCase()) {
			map.push(index);
			folded += lowered;
		}
	}

	return { folded, map };
}

function htmlToText(html: string): string {
	return html
		.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
		.replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, ' ')
		.replace(/<br\s*\/?>/gi, ' ')
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/gi, ' ')
		.replace(/&amp;/gi, '&')
		.replace(/&lt;/gi, '<')
		.replace(/&gt;/gi, '>')
		.replace(/&#39;|&apos;/gi, "'")
		.replace(/&quot;/gi, '"')
		.replace(/\s+/g, ' ')
		.trim();
}

function buildTrail(
	nodes: IDocumentationMenuHierarchy[] | undefined,
	slug: string,
	translate: (node: IDocumentationMenuHierarchy, field: 'title') => string,
	trail: string[] = [],
): string[] {
	if (!nodes) return [];

	for (const node of nodes) {
		const next = [...trail, translate(node, 'title')];
		if (node.slug === slug) return next.slice(0, -1);
		if (node.children?.length) {
			const found = buildTrail(node.children, slug, translate, next);
			if (found.length) return found;
		}
	}

	return [];
}

/** A window of the source text around the first hit. */
function buildSnippet(
	text: string,
	folded: string,
	map: number[],
	token: string,
): string {
	const at = folded.indexOf(token);
	if (at === -1) return text.slice(0, SNIPPET_RADIUS * 2).trim();

	const hitStart = map[at] ?? 0;
	const hitEnd = (map[at + token.length - 1] ?? hitStart) + 1;
	const start = Math.max(0, hitStart - SNIPPET_RADIUS);
	const end = Math.min(text.length, hitEnd + SNIPPET_RADIUS);
	const slice = text.slice(start, end).trim();

	return `${start > 0 ? '…' : ''}${slice}${end < text.length ? '…' : ''}`;
}

/**
 * Searches the documentation the reader is actually looking at.
 *
 * This used to return five hardcoded English rows ("Getting Started", "API
 * Reference") that no amount of typing could change, and selecting one only
 * logged to the console. The index is built from the menu hierarchy and the
 * page contents already in the query cache, so search costs no extra request,
 * works against whichever language is selected, and survives the API being
 * unavailable exactly as the rest of the viewer does.
 */
export default function useSearchHandler() {
	const [results, setResults] = useState<DocumentationResult[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const { translate } = useTranslationHook();
	const { i18n } = useTranslation();
	const menuHierarchy = useDocsMenuStore((state) => state.menuHierarchy);

	const { data: contents } = useDocumentationControllerFindAllContents<
		DocsContent[]
	>(
		{},
		{
			query: {
				queryKey: ['doc-contents'],
			},
		},
	);

	const documents = useMemo<IndexedDoc[]>(() => {
		const source = contents?.length ? contents : mockDocumentationContent;

		return source
			.filter((content) => content.menu?.slug)
			.map((content) => {
				const title = translate(content, 'title');
				const text = htmlToText(translate(content, 'content'));
				const headings = (content.topics ?? []).map((topic) =>
					translate(topic, 'heading'),
				);
				const trail = buildTrail(
					menuHierarchy,
					content.menu?.slug ?? '',
					translate,
				).join(' / ');

				return {
					id: content.id,
					title,
					trail,
					slug: content.menu?.slug ?? '',
					headings,
					text,
					haystack: {
						title: normalizeForSearch(title),
						trail: normalizeForSearch(trail),
						headings: headings.map(normalizeForSearch),
						...foldWithMap(text),
					},
				};
			});
		// Stripping HTML from every page is not something to redo on each render:
		// `translate` is a new closure every time but its output only changes with
		// the language, so the language is the dependency.
	}, [contents, menuHierarchy, i18n.language]);

	const performSearch = useCallback(
		(rawQuery: string) => {
			const normalized = normalizeForSearch(rawQuery);
			if (!normalized) {
				setResults([]);
				setIsLoading(false);
				return;
			}

			setIsLoading(true);
			const tokens = normalized.split(' ').filter(Boolean);

			const scored = documents
				.map((doc): DocumentationResult | null => {
					let relevance = 0;
					let matchedHeading: string | undefined;
					let snippetToken = '';

					for (const token of tokens) {
						let tokenScore = 0;

						if (doc.haystack.title === token) tokenScore += 120;
						else if (doc.haystack.title.startsWith(token)) tokenScore += 80;
						else if (doc.haystack.title.includes(token)) tokenScore += 55;

						const headingIndex = doc.haystack.headings.findIndex((heading) =>
							heading.includes(token),
						);
						if (headingIndex !== -1) {
							tokenScore += 30;
							matchedHeading ??= doc.headings[headingIndex];
						}

						if (doc.haystack.trail.includes(token)) tokenScore += 8;

						if (doc.haystack.folded.includes(token)) {
							tokenScore += 12;
							if (!snippetToken) snippetToken = token;
						}

						// Every word has to land somewhere, otherwise a two-word query
						// matches pages that only contain the commonest of the two.
						if (tokenScore === 0) return null;
						relevance += tokenScore;
					}

					const snippet = snippetToken
						? buildSnippet(
								doc.text,
								doc.haystack.folded,
								doc.haystack.map,
								snippetToken,
							)
						: doc.text.slice(0, SNIPPET_RADIUS * 2).trim();

					return {
						id: doc.id,
						title: doc.title,
						trail: doc.trail,
						snippet,
						heading: snippetToken ? undefined : matchedHeading,
						slug: doc.slug,
						relevance,
					};
				})
				.filter((result): result is DocumentationResult => result !== null)
				.sort((a, b) => b.relevance - a.relevance || a.title.localeCompare(b.title))
				.slice(0, MAX_RESULTS);

			setResults(scored);
			setIsLoading(false);
		},
		[documents],
	);

	return {
		performSearch,
		results,
		isLoading,
		indexSize: documents.length,
	};
}
