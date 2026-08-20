import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
	IconPreviewByIconName,
} from '@esm-front/shared-ui';
import type {
	DocsMenu,
	IDocumentationMenuHierarchy,
} from '@esm-front/shared/types';
import { ChevronDown, ExternalLink, Globe, LifeBuoy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import useDocsMenuStore from '../../../store/documentation-store';
import {
	DocsBaseSidebar,
	DocsBaseSidebarContent,
	DocsBaseSidebarGroup,
	DocsBaseSidebarGroupLabel,
	DocsBaseSidebarMenu,
	DocsBaseSidebarMenuButton,
	DocsBaseSidebarMenuItem,
	DocsBaseSidebarMenuSub,
	DocsBaseSidebarMenuSubButton,
	DocsBaseSidebarMenuSubItem,
} from './index';

interface DynamicSidebarProps
	extends React.ComponentProps<typeof DocsBaseSidebar> {}

type Translate = ReturnType<typeof useTranslationHook>['translate'];

function isItemActive(item: DocsMenu, currentPathname: string): boolean {
	const normalizedCurrentPath = currentPathname.replace(/^\/|\/$/g, '');
	const normalizedItemSlug = item.slug.replace(/^\/|\/$/g, '');

	if (normalizedCurrentPath === normalizedItemSlug) {
		return true;
	}

	if (normalizedCurrentPath.startsWith(`/${normalizedItemSlug}/`)) {
		return true;
	}

	if (item.children && item.children.length > 0) {
		return item.children.some((child) => isItemActive(child, currentPathname));
	}

	return false;
}

function hasChildren(item: DocsMenu): boolean {
	return Array.isArray(item.children) && item.children.length > 0;
}

/**
 * A fixed icon slot. Rendering the space even when a menu row has no icon (or
 * names one the icon set doesn't resolve) keeps every label on the same
 * left edge instead of letting some rows slide out of the column.
 */
function MenuIcon({ icon }: { icon?: string | null }) {
	return (
		<span className="flex h-4 w-4 shrink-0 items-center justify-center text-muted-foreground">
			{icon ? <IconPreviewByIconName iconName={icon} className="h-4 w-4" /> : null}
		</span>
	);
}

// A leaf entry inside a collapsible sub-menu (indented, no icon).
function SubLeaf({
	item,
	translate,
}: {
	item: DocsMenu;
	translate: Translate;
}) {
	const location = useLocation();
	const isActive = isItemActive(item, location.pathname);

	return (
		<DocsBaseSidebarMenuSubItem>
			<DocsBaseSidebarMenuSubButton asChild isActive={isActive}>
				<Link to={`/${item.slug}`}>{translate(item, 'title')}</Link>
			</DocsBaseSidebarMenuSubButton>
		</DocsBaseSidebarMenuSubItem>
	);
}

// A sub-menu node that itself has children: clickable (when it is a real
// page, i.e. type MENU) and expandable. Recurses for deeper levels.
function SubBranch({
	item,
	translate,
}: {
	item: DocsMenu;
	translate: Translate;
}) {
	const { t } = useTranslation();
	const location = useLocation();
	const isActive = isItemActive(item, location.pathname);
	const title = translate(item, 'title');
	const isLink = item.type === 'MENU';
	const [open, setOpen] = useState(isActive);

	// Arriving from search or a deep link has to reveal the entry in the nav,
	// not leave the reader with no idea where they landed.
	useEffect(() => {
		if (isActive) setOpen(true);
	}, [isActive]);

	return (
		<Collapsible
			open={open}
			onOpenChange={setOpen}
			className="group/subcollapsible"
		>
			<DocsBaseSidebarMenuSubItem>
				<div className="flex items-center">
					{isLink ? (
						<DocsBaseSidebarMenuSubButton
							asChild
							isActive={isActive}
							className="flex-1"
						>
							<Link to={`/${item.slug}`} onClick={() => setOpen(true)}>
								{title}
							</Link>
						</DocsBaseSidebarMenuSubButton>
					) : (
						<CollapsibleTrigger asChild>
							<DocsBaseSidebarMenuSubButton
								isActive={isActive}
								className="flex-1 cursor-pointer"
							>
								<span>{title}</span>
							</DocsBaseSidebarMenuSubButton>
						</CollapsibleTrigger>
					)}
					<CollapsibleTrigger asChild>
						<button
							type="button"
							data-docs-toggle
							aria-label={t('Bo`limni yoyish')}
							className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
						>
							<ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]/subcollapsible:rotate-180" />
						</button>
					</CollapsibleTrigger>
				</div>
				<CollapsibleContent>
					<DocsBaseSidebarMenuSub>
						{item.children?.map((child) =>
							child.is_active ? (
								hasChildren(child) ? (
									<SubBranch key={child.id} item={child} translate={translate} />
								) : (
									<SubLeaf key={child.id} item={child} translate={translate} />
								)
							) : null,
						)}
					</DocsBaseSidebarMenuSub>
				</CollapsibleContent>
			</DocsBaseSidebarMenuSubItem>
		</Collapsible>
	);
}

// A top-level group child without children: a plain link with its icon.
function MenuLeaf({
	item,
	translate,
}: {
	item: DocsMenu;
	translate: Translate;
}) {
	const location = useLocation();
	const isActive = isItemActive(item, location.pathname);

	return (
		<DocsBaseSidebarMenuItem>
			<Link to={`/${item.slug}`}>
				<DocsBaseSidebarMenuButton size="lg" isActive={isActive} asChild>
					<div className="flex h-8 items-center gap-2.5">
						<MenuIcon icon={item.icon} />
						<span>{translate(item, 'title')}</span>
					</div>
				</DocsBaseSidebarMenuButton>
			</Link>
		</DocsBaseSidebarMenuItem>
	);
}

// A top-level group child WITH children. When it is a real page (type MENU)
// its label navigates and the chevron toggles; a pure container (DROPDOWN)
// toggles from either.
function MenuBranch({
	item,
	translate,
}: {
	item: DocsMenu;
	translate: Translate;
}) {
	const { t } = useTranslation();
	const location = useLocation();
	const isActive = isItemActive(item, location.pathname);
	const title = translate(item, 'title');
	const isLink = item.type === 'MENU';
	const [open, setOpen] = useState(isActive);

	useEffect(() => {
		if (isActive) setOpen(true);
	}, [isActive]);

	return (
		<Collapsible open={open} onOpenChange={setOpen} className="group/collapsible">
			<DocsBaseSidebarMenuItem>
				<div className="flex items-center">
					{isLink ? (
						<Link
							to={`/${item.slug}`}
							className="min-w-0 flex-1"
							onClick={() => setOpen(true)}
						>
							<DocsBaseSidebarMenuButton size="lg" isActive={isActive} asChild>
								<div className="flex h-8 items-center gap-2.5">
									<MenuIcon icon={item.icon} />
									<span className="truncate">{title}</span>
								</div>
							</DocsBaseSidebarMenuButton>
						</Link>
					) : (
						<CollapsibleTrigger asChild>
							<DocsBaseSidebarMenuButton
								size="lg"
								isActive={isActive}
								className="min-w-0 flex-1 cursor-pointer gap-2.5"
							>
								<MenuIcon icon={item.icon} />
								<span className="truncate">{title}</span>
							</DocsBaseSidebarMenuButton>
						</CollapsibleTrigger>
					)}
					<CollapsibleTrigger asChild>
						<button
							type="button"
							data-docs-toggle
							aria-label={t('Bo`limni yoyish')}
							className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
						>
							<ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
						</button>
					</CollapsibleTrigger>
				</div>
				<CollapsibleContent>
					<DocsBaseSidebarMenuSub>
						{item.children?.map((child) =>
							child.is_active ? (
								hasChildren(child) ? (
									<SubBranch key={child.id} item={child} translate={translate} />
								) : (
									<SubLeaf key={child.id} item={child} translate={translate} />
								)
							) : null,
						)}
					</DocsBaseSidebarMenuSub>
				</CollapsibleContent>
			</DocsBaseSidebarMenuItem>
		</Collapsible>
	);
}

function GroupItemRenderer({
	item,
	translate,
}: {
	item: IDocumentationMenuHierarchy;
	translate: Translate;
}) {
	if (!item.is_active) return null;

	const title = translate(item, 'title');

	return (
		<DocsBaseSidebarGroup>
			<DocsBaseSidebarGroupLabel>{title}</DocsBaseSidebarGroupLabel>
			{hasChildren(item) && (
				<DocsBaseSidebarMenu>
					{item.children.map((child) =>
						child.is_active ? (
							hasChildren(child) ? (
								<MenuBranch key={child.id} item={child} translate={translate} />
							) : (
								<MenuLeaf key={child.id} item={child} translate={translate} />
							)
						) : null,
					)}
				</DocsBaseSidebarMenu>
			)}
		</DocsBaseSidebarGroup>
	);
}

export default function AppSidebar(props: DynamicSidebarProps) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const documentationStore = useDocsMenuStore();
	const sortedItems = [...documentationStore.menuHierarchy].sort(
		(a, b) => a.order - b.order,
	);

	const renderItem = (item: IDocumentationMenuHierarchy) => {
		if (item.type === 'GROUP') {
			return <GroupItemRenderer key={item.id} item={item} translate={translate} />;
		}

		// Standalone top-level MENU or DROPDOWN (not inside a group).
		return (
			<DocsBaseSidebarGroup key={item.id}>
				<DocsBaseSidebarMenu>
					{hasChildren(item) ? (
						<MenuBranch item={item} translate={translate} />
					) : (
						<MenuLeaf item={item} translate={translate} />
					)}
				</DocsBaseSidebarMenu>
			</DocsBaseSidebarGroup>
		);
	};

	return (
		<DocsBaseSidebar {...props}>
			{/* Scrolling belongs to the rail (desktop) or the sheet (mobile) — this
			    list stays `overflow-visible` so there is never a scroller inside a
			    scroller for a flick to get stuck in. */}
			<DocsBaseSidebarContent className="flex-none gap-0 overflow-visible pr-2">
				{sortedItems.map(renderItem)}
			</DocsBaseSidebarContent>

			{/* On phones these two links live at the foot of the nav rather than in a
			    second header menu — one menu on a small screen, not two. */}
			<div className="mt-2 flex flex-col gap-1 border-t border-border px-4 pb-2 pt-4 lg:hidden">
				<Link
					to="/"
					className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm text-muted-foreground"
				>
					<LifeBuoy className="h-4 w-4" />
					{t('Yordam')}
				</Link>
				<Link
					to="https://platform.edumon.uz"
					target="_blank"
					className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm text-muted-foreground"
				>
					<Globe className="h-4 w-4" />
					{t('Boshqaruv paneli')}
					<ExternalLink className="ml-auto h-3.5 w-3.5 opacity-60" />
				</Link>
			</div>
		</DocsBaseSidebar>
	);
}
