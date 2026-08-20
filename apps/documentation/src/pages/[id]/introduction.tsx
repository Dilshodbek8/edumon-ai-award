import { useTranslationHook } from '@esm-front/shared/hooks';
import { useDocumentationControllerFindAllContents } from '@esm-front/shared';
import {
	buttonVariants,
	cn,
	MinimalTiptapEditor,
	Skeleton,
} from '@esm-front/shared-ui';
import type {
	DocsContent,
	IDocumentationMenuHierarchy,
} from '@esm-front/shared/types';
import { ArrowLeft, ArrowRight, FileQuestion } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SectionSpineBar from '../../components/docs-toc/section-spine-bar';
import { DOC_CONTENT_ID } from '../../components/docs-toc/use-doc-outline';
import DocumentationActionsDropdown from '../../components/page-actions-dropdown';
import { mockDocumentationContent } from '../../mocks/documentation-mocks-content';
import useDocsMenuStore from '../../store/documentation-store';
import { formatDocDate } from '../../utils/format-doc-date';

function findContentBySlug(contents: DocsContent[] | undefined, slug: string) {
	if (!contents || !slug) return undefined;

	return contents.find((content) => content.menu?.slug === slug);
}

function flattenMenuOrder(
	nodes: IDocumentationMenuHierarchy[] | undefined,
): string[] {
	const slugs: string[] = [];
	if (!nodes) return slugs;
	for (const node of nodes) {
		if (node.type === 'MENU') slugs.push(node.slug);
		if (node.children?.length) slugs.push(...flattenMenuOrder(node.children));
	}
	return slugs;
}

/** The chain of group/section titles above a page, for the eyebrow. */
function findMenuTrail(
	nodes: IDocumentationMenuHierarchy[] | undefined,
	slug: string,
	trail: IDocumentationMenuHierarchy[] = [],
): IDocumentationMenuHierarchy[] {
	if (!nodes) return [];

	for (const node of nodes) {
		const next = [...trail, node];
		if (node.slug === slug) return next;
		if (node.children?.length) {
			const found = findMenuTrail(node.children, slug, next);
			if (found.length) return found;
		}
	}

	return [];
}

function findSiblingContents(
	contents: DocsContent[] | undefined,
	currentContent: DocsContent | undefined,
	orderedSlugs: string[],
) {
	if (!contents || !currentContent || !orderedSlugs.length)
		return { previous: undefined, next: undefined };

	const bySlug = new Map(
		contents.map((content) => [content.menu?.slug ?? '', content]),
	);
	const currentSlug = currentContent.menu?.slug;
	const currentIndex = currentSlug ? orderedSlugs.indexOf(currentSlug) : -1;
	if (currentIndex === -1) return { previous: undefined, next: undefined };

	return {
		previous:
			currentIndex > 0 ? bySlug.get(orderedSlugs[currentIndex - 1]) : undefined,
		next:
			currentIndex < orderedSlugs.length - 1
				? bySlug.get(orderedSlugs[currentIndex + 1])
				: undefined,
	};
}

function sameHeadingText(a: string, b: string): boolean {
	const fold = (value: string) =>
		value
			.toLocaleLowerCase()
			.replace(/[''`ʻʼ‘’]/g, '')
			.replace(/[^\p{Letter}\p{Number}]+/gu, '')
			.trim();

	return fold(a) === fold(b) && fold(a).length > 0;
}

/**
 * Authored pages open with a heading repeating their own title, because the
 * title and the first heading come from the same line of the source markdown.
 * Rendered together that is the same sentence twice, so the duplicate is
 * dropped — only when it is the first element and the text actually matches.
 */
function hideDuplicateLeadHeading(root: HTMLElement, title: string) {
	const first = root.querySelector<HTMLElement>(
		'.ProseMirror > :is(h1, h2, h3)',
	);
	if (!first || first.dataset.docsDuplicate === 'true') return;
	if (first !== first.parentElement?.firstElementChild) return;
	if (!sameHeadingText(first.textContent ?? '', title)) return;

	first.dataset.docsDuplicate = 'true';
	first.style.display = 'none';
}

/**
 * Authored tables are laid out `table-layout: fixed; width: 100%`, which on a
 * phone squeezes four columns into 360px. Giving each table its own horizontal
 * scroller keeps the page's own scroll vertical-only.
 */
function wrapDocTables(root: HTMLElement, label: string) {
	for (const table of Array.from(root.querySelectorAll('table'))) {
		if (table.parentElement?.classList.contains('docs-table-scroll')) continue;

		const scroller = document.createElement('div');
		scroller.className = 'docs-table-scroll';
		// Focusable so the table can be scrolled from the keyboard, and named so
		// that focus stop announces what it is.
		scroller.setAttribute('tabindex', '0');
		scroller.setAttribute('role', 'region');
		scroller.setAttribute('aria-label', label);
		table.replaceWith(scroller);
		scroller.append(table);
	}
}

interface IntroductionProps {
	useStaticMock?: boolean;
}

interface DocumentationNavigationProps {
	previous?: DocsContent;
	next?: DocsContent;
	onTranslate: (content: DocsContent, field: 'title' | 'content') => string;
}

function DocumentationNavigation({
	previous,
	next,
	onTranslate,
}: DocumentationNavigationProps) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const navigate = useNavigate();

	const handleNavigation = (targetSlug: string) => {
		const basePath = pathname.split('/').slice(0, -1).join('/');
		navigate(`${basePath}/${targetSlug}`);
	};

	if (!previous && !next) {
		return null;
	}

	return (
		<nav className="mt-14 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
			{previous ? (
				<button
					type="button"
					onClick={() => handleNavigation(previous.menu?.slug || '')}
					className="group flex flex-col gap-1 rounded-xl border border-border px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-accent/40"
				>
					<span className="docs-eyebrow flex items-center gap-1.5">
						<ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
						{t('Oldingi')}
					</span>
					<span className="text-sm font-medium text-foreground">
						{onTranslate(previous, 'title')}
					</span>
				</button>
			) : (
				<span className="hidden sm:block" />
			)}

			{next ? (
				<button
					type="button"
					onClick={() => handleNavigation(next.menu?.slug || '')}
					className="group flex flex-col items-end gap-1 rounded-xl border border-border px-4 py-3 text-right transition-colors hover:border-primary/40 hover:bg-accent/40 sm:col-start-2"
				>
					<span className="docs-eyebrow flex items-center gap-1.5">
						{t('Keyingi')}
						<ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
					</span>
					<span className="text-sm font-medium text-foreground">
						{onTranslate(next, 'title')}
					</span>
				</button>
			) : null}
		</nav>
	);
}

function DocumentSkeleton() {
	return (
		<div className="flex flex-col gap-4" aria-hidden>
			<Skeleton className="h-3 w-32" />
			<Skeleton className="h-8 w-2/3" />
			<div className="mt-6 flex flex-col gap-3">
				<Skeleton className="h-4 w-full" />
				<Skeleton className="h-4 w-11/12" />
				<Skeleton className="h-4 w-4/5" />
				<Skeleton className="h-4 w-full" />
				<Skeleton className="h-4 w-3/4" />
			</div>
		</div>
	);
}

export default function Introduction({
	useStaticMock = false,
}: IntroductionProps) {
	const { t, i18n } = useTranslation();
	const { pathname } = useLocation();
	const { translate } = useTranslationHook();
	const { data: documentationContents, isLoading } =
		useDocumentationControllerFindAllContents<DocsContent[]>(
			{},
			{
				query: {
					queryKey: ['doc-contents'],
				},
			},
		);

	const slug = pathname.split('/').pop() || '';

	const contentSource = useStaticMock
		? mockDocumentationContent
		: documentationContents;

	const menuHierarchy = useDocsMenuStore((state) => state.menuHierarchy);
	const orderedSlugs = useMemo(
		() => flattenMenuOrder(menuHierarchy),
		[menuHierarchy],
	);

	const foundContent = findContentBySlug(contentSource, slug);
	const { previous, next } = findSiblingContents(
		contentSource,
		foundContent,
		orderedSlugs,
	);

	const trail = useMemo(
		() => findMenuTrail(menuHierarchy, slug).slice(0, -1),
		[menuHierarchy, slug],
	);

	const proseRef = useRef<HTMLDivElement>(null);

	// `useTranslationHook` returns a fresh `translate` closure on every render,
	// so the previous effect — `[foundContent, translate, i18n.language]`
	// bumping a key counter — re-ran on every render and remounted the editor in
	// a loop. The content is a pure function of the page and the language, so it
	// is derived instead of stored, and the key is derived with it. `translate`
	// is deliberately not a dependency: its identity changes every render while
	// its output only changes with the language.
	const translatedContent = useMemo(
		() => (foundContent ? translate(foundContent, 'content') : ''),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[foundContent, i18n.language],
	);
	const editorKey = `${slug}:${i18n.language}`;

	// The editor renders authored HTML asynchronously, so these run after each
	// content change rather than once on mount.
	const pageTitle = foundContent ? translate(foundContent, 'title') : '';

	useEffect(() => {
		const root = proseRef.current;
		if (!root) return;

		const tableLabel = t('Jadval');
		const enhance = () => {
			hideDuplicateLeadHeading(root, pageTitle);
			wrapDocTables(root, tableLabel);
		};

		enhance();
		const observer = new MutationObserver(enhance);
		observer.observe(root, { childList: true, subtree: true });

		return () => observer.disconnect();
	}, [translatedContent, pageTitle, t]);

	const updatedAt = foundContent?.updated_at ?? foundContent?.published_at;

	const formattedUpdatedAt = useMemo(
		() => (updatedAt ? formatDocDate(updatedAt, i18n.language) : ''),
		[updatedAt, i18n.language],
	);

	if (!foundContent) {
		return (
			<main className="docs-doc px-4 py-10 sm:px-6 lg:px-0">
				<div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
					<FileQuestion className="h-8 w-8 text-muted-foreground" />
					{isLoading ? (
						<p className="text-sm text-muted-foreground">{t('Yuklanmoqda...')}</p>
					) : (
						<>
							<h1 className="docs-title">{t('Bu sahifa topilmadi')}</h1>
							<p className="text-sm text-muted-foreground">
								{t(
									'Havola eskirgan bo`lishi mumkin. Chap menyudan bo`limni tanlang yoki qidiruvdan foydalaning.',
								)}
							</p>
							{/* `Button asChild` renders `{icon}{children}` into a Radix Slot,
							    which throws `React.Children.only` when no icon is passed —
							    so the link carries the button styling directly. */}
							<Link
								to="/"
								className={cn(
									buttonVariants({ variant: 'outline', size: 'sm' }),
									'mt-2',
								)}
							>
								{t('Hujjatlar boshiga')}
							</Link>
						</>
					)}
				</div>
			</main>
		);
	}

	return (
		<main className="docs-doc min-w-0">
			<SectionSpineBar className="xl:hidden" />

			<article className="px-4 pb-16 pt-6 sm:px-6 lg:px-0 lg:pt-8">
				<header className="docs-measure">
					{trail.length > 0 && (
						<p className="docs-eyebrow mb-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1">
							{trail.map((node, index) => (
								<span key={node.id} className="flex items-center gap-1.5">
									{index > 0 && <span className="opacity-40">/</span>}
									{translate(node, 'title')}
								</span>
							))}
						</p>
					)}

					{/* Page actions sit beside the title rather than under it — on a
					    phone they'd otherwise take a whole row between the title and
					    the first sentence. */}
					<div className="flex items-start justify-between gap-3 sm:gap-6">
						<h1 className="docs-title min-w-0 flex-1">
							{translate(foundContent, 'title')}
						</h1>

						<div className="shrink-0 pt-1">
							<DocumentationActionsDropdown content={foundContent} />
						</div>
					</div>

					{formattedUpdatedAt && (
						<p className="docs-meta mt-3 text-xs text-muted-foreground">
							{t('Yangilangan')} {formattedUpdatedAt}
						</p>
					)}
				</header>

				<div
					ref={proseRef}
					id={DOC_CONTENT_ID}
					className="docs-measure mt-6 border-t border-border pt-7"
				>
					{isLoading && !translatedContent ? (
						<DocumentSkeleton />
					) : (
						<MinimalTiptapEditor
							key={editorKey}
							organizationId="1"
							hideToolbar
							readOnly
							editable={false}
							value={translatedContent}
							className="min-h-0"
							editorContentClassName="docs-prose p-0"
						/>
					)}
				</div>

				<div className="docs-measure">
					<DocumentationNavigation
						previous={previous}
						next={next}
						onTranslate={translate}
					/>
				</div>
			</article>
		</main>
	);
}
