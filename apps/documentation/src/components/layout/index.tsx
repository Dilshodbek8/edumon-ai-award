import type React from 'react';
import SearchProvider from '../../context/search-context';
import { DocOutlineProvider } from '../docs-toc/use-doc-outline';
import TableOfContents from '../docs-toc/table-of-contents';
import CommandMenu from './command-menu';
import DocsBaseSidebarProvider from './docs-sidebar';
import AppSidebar from './docs-sidebar/app-sidebar';
import SiteHeader from './site-header';

/**
 * The docs shell.
 *
 * One scroller: the page. The previous shell gave the content column a fixed
 * `h-[calc(100vh-var(--header-height))]` with `overflow-hidden` and scrolled an
 * inner div instead, which broke reading on phones in four separate ways —
 * mobile Safari's `100vh` is taller than the visible viewport so the footer nav
 * sat under the browser chrome, the address bar never collapsed because the
 * document itself never scrolled, touch momentum died at the inner box, and
 * every `window.scrollTo` in the table of contents targeted a scroller that
 * wasn't moving.
 *
 * Now the document flows in the page and only the two rails are sticky, each
 * scrolling internally just when its own content is taller than the viewport.
 */
export default function DocsLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<SearchProvider>
			<CommandMenu />
			<DocsBaseSidebarProvider className="min-h-dvh flex-col">
				<DocOutlineProvider>
					<SiteHeader />

					<div className="mx-auto w-full max-w-[85rem] flex-1 lg:px-6">
						<div className="lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[15.5rem_minmax(0,1fr)_15rem] xl:gap-10">
							{/* Sticky, with its own scrollbar only when the 60-odd nav
							    entries outgrow the viewport. `overscroll-contain` keeps a
							    flick inside the rail from scrolling the page behind it. */}
							<AppSidebar
								className="hidden lg:flex lg:sticky lg:top-[var(--header-height)] lg:max-h-[calc(100dvh-var(--header-height))] lg:overflow-y-auto lg:overscroll-contain lg:py-7 lg:pr-2"
								variant="sidebar"
								collapsible="offcanvas"
							/>

							{children}

							<div className="hidden xl:block">
								<TableOfContents className="sticky top-[var(--header-height)] flex max-h-[calc(100dvh-var(--header-height))] overflow-y-auto overscroll-contain py-7 pl-1" />
							</div>
						</div>
					</div>
				</DocOutlineProvider>
			</DocsBaseSidebarProvider>
		</SearchProvider>
	);
}
