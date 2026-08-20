import {
	Button,
	cn,
	Input,
	Separator,
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	Skeleton,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { PanelLeftIcon } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { useIsDocsDesktop } from '../../../hooks/use-is-docs-desktop';

const SIDEBAR_WIDTH = '20rem';
const SIDEBAR_WIDTH_ICON = '3rem';
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

type DocsBaseSidebarContextProps = {
	state: 'expanded' | 'collapsed';
	open: boolean;
	setOpen: (open: boolean) => void;
	openMobile: boolean;
	setOpenMobile: (open: boolean) => void;
	isMobile: boolean;
	toggleDocsBaseSidebar: () => void;
};

const DocsBaseSidebarContext =
	React.createContext<DocsBaseSidebarContextProps | null>(null);

function useDocsBaseSidebar() {
	const context = React.useContext(DocsBaseSidebarContext);
	if (!context) {
		throw new Error(
			'useDocsBaseSidebar must be used within a DocsBaseSidebarProvider.',
		);
	}

	return context;
}

export default function DocsBaseSidebarProvider({
	defaultOpen = true,
	open: openProp,
	onOpenChange: setOpenProp,
	className,
	style,
	children,
	...props
}: React.ComponentProps<'div'> & {
	defaultOpen?: boolean;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
}) {
	const isMobile = !useIsDocsDesktop();
	const [openMobile, setOpenMobile] = React.useState(false);
	const { pathname } = useLocation();

	// Opening a doc from the sheet should take the reader to it, not leave the
	// nav covering what they just chose.
	React.useEffect(() => setOpenMobile(false), [pathname]);

	// This is the internal state of the sidebar.
	// We use openProp and setOpenProp for control from outside the component.
	const [_open, _setOpen] = React.useState(defaultOpen);
	const open = openProp ?? _open;
	const setOpen = React.useCallback(
		(value: boolean | ((value: boolean) => boolean)) => {
			const openState = typeof value === 'function' ? value(open) : value;
			if (setOpenProp) {
				setOpenProp(openState);
			} else {
				_setOpen(openState);
			}
		},
		[setOpenProp, open],
	);

	// Helper to toggle the sidebar.
	const toggleDocsBaseSidebar = React.useCallback(() => {
		return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open);
	}, [isMobile, setOpen, setOpenMobile]);

	// Adds a keyboard shortcut to toggle the sidebar.
	React.useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (
				event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
				(event.metaKey || event.ctrlKey)
			) {
				event.preventDefault();
				toggleDocsBaseSidebar();
			}
		};

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [toggleDocsBaseSidebar]);

	// We add a state so that we can do data-state="expanded" or "collapsed".
	// This makes it easier to style the sidebar with Tailwind classes.
	const state = open ? 'expanded' : 'collapsed';

	const contextValue = React.useMemo<DocsBaseSidebarContextProps>(
		() => ({
			state,
			open,
			setOpen,
			isMobile,
			openMobile,
			setOpenMobile,
			toggleDocsBaseSidebar,
		}),
		[
			state,
			open,
			setOpen,
			isMobile,
			openMobile,
			setOpenMobile,
			toggleDocsBaseSidebar,
		],
	);

	return (
		<DocsBaseSidebarContext.Provider value={contextValue}>
			<div
				data-slot="sidebar-wrapper"
				style={
					{
						'--sidebar-width': SIDEBAR_WIDTH,
						'--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
						...style,
					} as React.CSSProperties
				}
				className={cn(
					'group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-dvh w-full',
					className,
				)}
				{...props}
			>
				{children}
			</div>
		</DocsBaseSidebarContext.Provider>
	);
}

function DocsBaseSidebar({
	side = 'left',
	variant = 'sidebar',
	collapsible = 'offcanvas',
	className,
	children,
	...props
}: React.ComponentProps<'div'> & {
	side?: 'left' | 'right';
	variant?: 'sidebar' | 'floating' | 'inset';
	collapsible?: 'offcanvas' | 'icon' | 'none';
}) {
	const { isMobile, state, openMobile, setOpenMobile } = useDocsBaseSidebar();
	const { t } = useTranslation();

	if (collapsible === 'none') {
		return (
			<div
				data-slot="sidebar"
				className={cn(
					'bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col',
					className,
				)}
				{...props}
			>
				{children}
			</div>
		);
	}

	// Phone and tablet: the nav lives in a sheet. `h-dvh` rather than the
	// shared component's `h-screen`, so the bottom of a 60-entry nav isn't
	// parked behind mobile Safari's toolbar, and the list owns its own
	// scrollbar instead of relying on the page.
	if (isMobile) {
		return (
			<Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
				<SheetContent
					data-sidebar="sidebar"
					data-slot="sidebar"
					data-mobile="true"
					className={cn(
						'flex h-dvh max-h-dvh w-[19rem] flex-col gap-0 bg-background p-0 text-sidebar-foreground [&>button]:hidden',
					)}
					side={side}
				>
					<SheetHeader className="sr-only">
						<SheetTitle>{t('Yon panel')}</SheetTitle>
						<SheetDescription>{t('Mobil yon panelni ko`rsatadi.')}</SheetDescription>
					</SheetHeader>
					<div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto overscroll-contain py-4">
						{children}
					</div>
				</SheetContent>
			</Sheet>
		);
	}

	// Desktop: a plain column. The grid in the shell owns the width, and the
	// className it passes owns the sticky offset and internal scrolling. The
	// previous `fixed` + phantom-gap construction (shadcn's offcanvas pattern)
	// fought the grid and pinned the rail to the viewport rather than the
	// content container.
	return (
		<div
			data-state={state}
			data-variant={variant}
			data-side={side}
			data-slot="sidebar"
			className={cn('flex flex-col text-sidebar-foreground', className)}
			{...props}
		>
			{children}
		</div>
	);
}

function DocsBaseSidebarTrigger({
	className,
	onClick,
	...props
}: React.ComponentProps<typeof Button>) {
	const { toggleDocsBaseSidebar } = useDocsBaseSidebar();
	const { t } = useTranslation();

	return (
		<Button
			data-sidebar="trigger"
			data-slot="sidebar-trigger"
			variant="ghost"
			size="icon"
			className={cn('size-7', className)}
			onClick={(event) => {
				onClick?.(event);
				toggleDocsBaseSidebar();
			}}
			{...props}
		>
			<PanelLeftIcon />
			<span className="sr-only">{t('Yon panelni yoqish/o`chirish')}</span>
		</Button>
	);
}

function DocsBaseSidebarRail({
	className,
	...props
}: React.ComponentProps<'button'>) {
	const { toggleDocsBaseSidebar } = useDocsBaseSidebar();
	const { t } = useTranslation();

	return (
		<button
			data-sidebar="rail"
			data-slot="sidebar-rail"
			aria-label={t('Yon panelni yoqish/o`chirish')}
			tabIndex={-1}
			onClick={toggleDocsBaseSidebar}
			title={t('Yon panelni yoqish/o`chirish')}
			className={cn(
				'hover:after:bg-sidebar-border absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] sm:flex',
				'in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize',
				'[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize',
				'hover:group-data-[collapsible=offcanvas]:bg-sidebar group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full',
				'[[data-side=left][data-collapsible=offcanvas]_&]:-right-2',
				'[[data-side=right][data-collapsible=offcanvas]_&]:-left-2',
				className,
			)}
			{...props}
		/>
	);
}

function DocsBaseSidebarInset({
	className,
	...props
}: React.ComponentProps<'main'>) {
	return (
		<main
			data-slot="sidebar-inset"
			className={cn(
				'bg-background relative flex w-full flex-1 flex-col',
				'md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2',
				className,
			)}
			{...props}
		/>
	);
}

function DocsBaseSidebarInput({
	className,
	...props
}: React.ComponentProps<typeof Input>) {
	return (
		<Input
			data-slot="sidebar-input"
			data-sidebar="input"
			className={cn('bg-background h-8 w-full shadow-none', className)}
			{...props}
		/>
	);
}

function DocsBaseSidebarHeader({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="sidebar-header"
			data-sidebar="header"
			className={cn('flex flex-col gap-2 p-2', className)}
			{...props}
		/>
	);
}

function DocsBaseSidebarFooter({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="sidebar-footer"
			data-sidebar="footer"
			className={cn('flex flex-col gap-2 p-2', className)}
			{...props}
		/>
	);
}

function DocsBaseSidebarSeparator({
	className,
	...props
}: React.ComponentProps<typeof Separator>) {
	return (
		<Separator
			data-slot="sidebar-separator"
			data-sidebar="separator"
			className={cn('bg-sidebar-border mx-2 w-auto', className)}
			{...props}
		/>
	);
}

function DocsBaseSidebarContent({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="sidebar-content"
			data-sidebar="content"
			className={cn(
				'flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden',
				className,
			)}
			{...props}
		/>
	);
}

function DocsBaseSidebarGroup({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="sidebar-group"
			data-sidebar="group"
			className={cn('relative flex w-full min-w-0 flex-col p-2', className)}
			{...props}
		/>
	);
}

function DocsBaseSidebarGroupLabel({
	className,
	asChild = false,
	...props
}: Omit<React.ComponentProps<'div'>, 'onBeforeInput' | 'onInput'> & {
	asChild?: boolean;
}) {
	const Comp = asChild ? Slot : 'div';

	return (
		<Comp
			data-slot="sidebar-group-label"
			data-sidebar="group-label"
			className={cn(
				'text-muted-foreground ring-sidebar-ring flex h-7 shrink-0 items-center rounded-md px-2 text-[0.6875rem] font-semibold uppercase tracking-[0.085em] outline-hidden transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0',
				'group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0',
				className,
			)}
			{...props}
		/>
	);
}

function DocsBaseSidebarGroupAction({
	className,
	asChild = false,
	...props
}: Omit<React.ComponentProps<'button'>, 'onBeforeInput' | 'onInput'> & {
	asChild?: boolean;
}) {
	const Comp = asChild ? Slot : 'button';

	return (
		<Comp
			data-slot="sidebar-group-action"
			data-sidebar="group-action"
			className={cn(
				'text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-md p-0 outline-hidden transition-transform focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0',
				'after:absolute after:-inset-2 md:after:hidden',
				'group-data-[collapsible=icon]:hidden',
				className,
			)}
			{...props}
		/>
	);
}

function DocsBaseSidebarGroupContent({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="sidebar-group-content"
			data-sidebar="group-content"
			className={cn('w-full text-sm', className)}
			{...props}
		/>
	);
}

function DocsBaseSidebarMenu({
	className,
	...props
}: React.ComponentProps<'ul'>) {
	return (
		<ul
			data-slot="sidebar-menu"
			data-sidebar="menu"
			className={cn('flex w-full min-w-0 flex-col gap-1', className)}
			{...props}
		/>
	);
}

function DocsBaseSidebarMenuItem({
	className,
	...props
}: React.ComponentProps<'li'>) {
	return (
		<li
			data-slot="sidebar-menu-item"
			data-sidebar="menu-item"
			className={cn('group/menu-item relative', className)}
			{...props}
		/>
	);
}

// Active state is the violet spine segment (see `docs-nav-spine` in
// styles.css), not a filled pill — the same visual language the table of
// contents uses for "you are here", so the two rails read as one system.
export const sidebarMenuButtonVariants = cva(
	'docs-nav-item peer/menu-button relative flex w-full items-center gap-2 overflow-hidden rounded-md px-2 py-1 text-left text-sm outline-hidden ring-sidebar-ring transition-colors hover:bg-sidebar-accent/70 focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:font-medium data-[active=true]:text-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
	{
		variants: {
			variant: {
				default: 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
				outline:
					'bg-background shadow-[0_0_0_1px_hsl(var(--sidebar-border))] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_hsl(var(--sidebar-accent))]',
			},
			size: {
				default: 'h-8 text-sm',
				sm: 'h-7 text-xs',
				lg: 'h-9 text-sm group-data-[collapsible=icon]:p-0!',
			},
		},
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
);

function DocsBaseSidebarMenuButton({
	asChild = false,
	isActive = false,
	variant = 'default',
	size = 'default',
	tooltip,
	className,
	...props
}: React.ComponentProps<'button'> & {
	asChild?: boolean;
	isActive?: boolean;
	tooltip?: string | React.ComponentProps<typeof TooltipContent>;
} & VariantProps<typeof sidebarMenuButtonVariants>) {
	const Comp = asChild ? Slot : 'button';
	const { isMobile, state } = useDocsBaseSidebar();

	const button = (
		<Comp
			data-slot="sidebar-menu-button"
			data-sidebar="menu-button"
			data-size={size}
			data-active={isActive}
			className={cn(sidebarMenuButtonVariants({ variant, size }), className)}
			{...props}
		/>
	);

	if (!tooltip) {
		return button;
	}

	if (typeof tooltip === 'string') {
		tooltip = {
			children: tooltip,
		};
	}

	return (
		<Tooltip>
			<TooltipTrigger asChild>{button}</TooltipTrigger>
			<TooltipContent
				side="right"
				align="center"
				hidden={state !== 'collapsed' || isMobile}
				{...tooltip}
			/>
		</Tooltip>
	);
}

function DocsBaseSidebarMenuAction({
	className,
	asChild = false,
	showOnHover = false,
	...props
}: Omit<React.ComponentProps<'button'>, 'onBeforeInput' | 'onInput'> & {
	asChild?: boolean;
	showOnHover?: boolean;
}) {
	const Comp = asChild ? Slot : 'button';

	return (
		<Comp
			data-slot="sidebar-menu-action"
			data-sidebar="menu-action"
			className={cn(
				'text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground peer-hover/menu-button:text-sidebar-accent-foreground absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-md p-0 outline-hidden transition-transform focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0',
				// Increases the hit area of the button on mobile.
				'after:absolute after:-inset-2 md:after:hidden',
				'peer-data-[size=sm]/menu-button:top-1',
				'peer-data-[size=default]/menu-button:top-1.5',
				'peer-data-[size=lg]/menu-button:top-2.5',
				'group-data-[collapsible=icon]:hidden',
				showOnHover &&
					'peer-data-[active=true]/menu-button:text-sidebar-accent-foreground group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 md:opacity-0',
				className,
			)}
			{...props}
		/>
	);
}

function DocsBaseSidebarMenuBadge({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="sidebar-menu-badge"
			data-sidebar="menu-badge"
			className={cn(
				'text-sidebar-foreground pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums select-none',
				'peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[active=true]/menu-button:text-sidebar-accent-foreground',
				'peer-data-[size=sm]/menu-button:top-1',
				'peer-data-[size=default]/menu-button:top-1.5',
				'peer-data-[size=lg]/menu-button:top-2.5',
				'group-data-[collapsible=icon]:hidden',
				className,
			)}
			{...props}
		/>
	);
}

function DocsBaseSidebarMenuSkeleton({
	className,
	showIcon = false,
	...props
}: React.ComponentProps<'div'> & {
	showIcon?: boolean;
}) {
	// Random width between 50 to 90%.
	const width = React.useMemo(() => {
		return `${Math.floor(Math.random() * 40) + 50}%`;
	}, []);

	return (
		<div
			data-slot="sidebar-menu-skeleton"
			data-sidebar="menu-skeleton"
			className={cn('flex h-8 items-center gap-2 rounded-md px-2', className)}
			{...props}
		>
			{showIcon && (
				<Skeleton className="size-4 rounded-md" data-sidebar="menu-skeleton-icon" />
			)}
			<Skeleton
				className="h-4 max-w-(--skeleton-width) flex-1"
				data-sidebar="menu-skeleton-text"
				style={
					{
						'--skeleton-width': width,
					} as React.CSSProperties
				}
			/>
		</div>
	);
}

function DocsBaseSidebarMenuSub({
	className,
	...props
}: React.ComponentProps<'ul'>) {
	return (
		<ul
			data-slot="sidebar-menu-sub"
			data-sidebar="menu-sub"
			className={cn(
				'border-sidebar-border mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l px-2.5 py-0.5',
				'group-data-[collapsible=icon]:hidden',
				className,
			)}
			{...props}
		/>
	);
}

function DocsBaseSidebarMenuSubItem({
	className,
	...props
}: React.ComponentProps<'li'>) {
	return (
		<li
			data-slot="sidebar-menu-sub-item"
			data-sidebar="menu-sub-item"
			className={cn('group/menu-sub-item relative', className)}
			{...props}
		/>
	);
}

function DocsBaseSidebarMenuSubButton({
	asChild = false,
	size = 'md',
	isActive = false,
	className,
	...props
}: Omit<React.ComponentProps<'a'>, 'onBeforeInput' | 'onInput'> & {
	asChild?: boolean;
	size?: 'sm' | 'md' | 'lg';
	isActive?: boolean;
}) {
	const Comp = asChild ? Slot : 'a';

	return (
		<Comp
			data-slot="sidebar-menu-sub-button"
			data-sidebar="menu-sub-button"
			data-size={size}
			data-active={isActive}
			className={cn(
				'docs-nav-item docs-nav-item--sub text-muted-foreground ring-sidebar-ring hover:bg-sidebar-accent/70 hover:text-foreground relative flex min-h-8 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-3 py-1.5 outline-hidden transition-colors focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
				'data-[active=true]:font-medium data-[active=true]:text-foreground',
				size === 'sm' && 'text-xs',
				size === 'md' && 'text-[0.8125rem]',
				size === 'lg' && 'text-base',
				'group-data-[collapsible=icon]:hidden',
				className,
			)}
			{...props}
		/>
	);
}

export {
	DocsBaseSidebar,
	DocsBaseSidebarContent,
	DocsBaseSidebarFooter,
	DocsBaseSidebarGroup,
	DocsBaseSidebarGroupAction,
	DocsBaseSidebarGroupContent,
	DocsBaseSidebarGroupLabel,
	DocsBaseSidebarHeader,
	DocsBaseSidebarInput,
	DocsBaseSidebarInset,
	DocsBaseSidebarMenu,
	DocsBaseSidebarMenuAction,
	DocsBaseSidebarMenuBadge,
	DocsBaseSidebarMenuButton,
	DocsBaseSidebarMenuItem,
	DocsBaseSidebarMenuSkeleton,
	DocsBaseSidebarMenuSub,
	DocsBaseSidebarMenuSubButton,
	DocsBaseSidebarMenuSubItem,
	DocsBaseSidebarRail,
	DocsBaseSidebarSeparator,
	DocsBaseSidebarTrigger,
	useDocsBaseSidebar,
};
