import { cn } from '@esm-front/shared-ui';
import {
	BookOpen,
	CalendarDays,
	LayoutDashboard,
	ShoppingBag,
	User,
	Users,
} from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router-dom';
import { routePaths } from '../routes/route-paths';
import { haptic } from '@esm-front/shared/utils';

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

interface Tab {
	to: string;
	label: string;
	icon: IconComponent;
	/** Routes whose pathname-prefix should also light this tab up. */
	matchPrefix?: string[];
}

/**
 * Floating bottom-tabs pill — visible only below `md`. Replaces the
 * desktop horizontal nav on phones / inside Telegram. Overflows
 * horizontally if the tab labels don't fit, with the active tab
 * scrolled into the centre of the viewport on every route change.
 */
export function BottomTabs() {
	const { t } = useTranslation();
	const location = useLocation();
	const scrollerRef = useRef<HTMLDivElement | null>(null);

	const tabs: Tab[] = [
		{
			to: routePaths.dashboard,
			label: t('Boshqaruv paneli'),
			icon: LayoutDashboard,
			matchPrefix: ['/', routePaths.dashboard],
		},
		{
			to: routePaths.groups,
			label: t('Guruhlar'),
			icon: Users,
			matchPrefix: [routePaths.groups],
		},
		{
			to: routePaths.schedule,
			label: t('Dars jadvali'),
			icon: CalendarDays,
		},
		{
			to: routePaths.vocabulary,
			label: t("Lug'at"),
			icon: BookOpen,
			matchPrefix: [routePaths.vocabulary],
		},
		{
			to: routePaths.market,
			label: t('Mahsulotlar'),
			icon: ShoppingBag,
		},
		{
			to: routePaths.profile,
			label: t('Profil'),
			icon: User,
		},
	];

	// Keep the active tab visible when the bar has overflowed. On route
	// change, smooth-scroll it into the centre of the visible viewport.
	// Query the live DOM via [aria-current="page"] (which NavLink sets
	// automatically) — runs post-commit so there's exactly one match.
	useEffect(() => {
		const scroller = scrollerRef.current;
		if (!scroller) return;
		const active = scroller.querySelector<HTMLAnchorElement>(
			'[aria-current="page"]',
		);
		if (!active) return;
		active.scrollIntoView({
			behavior: 'smooth',
			inline: 'center',
			block: 'nearest',
		});
	}, [location.pathname]);

	const isActive = (tab: Tab) => {
		if (location.pathname === tab.to) return true;
		const prefixes = tab.matchPrefix ?? [tab.to];
		return prefixes.some((p) => {
			if (p === '/') return location.pathname === '/';
			return location.pathname === p || location.pathname.startsWith(`${p}/`);
		});
	};

	return (
		<nav
			aria-label={t('Asosiy navigatsiya')}
			className={cn(
				'md:hidden fixed z-40 overflow-hidden',
				'bg-background/85 supports-[backdrop-filter]:bg-background/65',
			)}
			style={{
				left: 'max(var(--safe-left, 0px), 14px)',
				right: 'max(var(--safe-right, 0px), 14px)',
				bottom: 'calc(var(--safe-bottom) + var(--tab-bar-gap, 12px))',
				height: 'var(--tab-bar-h, 60px)',
				borderRadius: 9999,
				backdropFilter: 'blur(22px) saturate(160%)',
				WebkitBackdropFilter: 'blur(22px) saturate(160%)',
				border: '1px solid hsl(var(--border))',
				boxShadow:
					'0 18px 40px -12px rgba(0, 0, 0, 0.18), 0 6px 14px -6px rgba(0, 0, 0, 0.10)',
			}}
		>
			<div
				ref={scrollerRef}
				className="tab-bar-scroller flex h-full items-stretch overflow-x-auto overflow-y-hidden"
				style={{
					// `safe center` centers the tabs when they all fit, but falls
					// back to flex-start when they overflow — without `safe`, an
					// overflow makes the first tab unreachable because the scroll
					// position can't go negative.
					justifyContent: 'safe center',
					scrollSnapType: 'x mandatory',
					scrollbarWidth: 'none',
					msOverflowStyle: 'none',
					padding: '0 8px',
					gap: 2,
				}}
			>
				{tabs.map((tab) => {
					const active = isActive(tab);
					const Icon = tab.icon;
					return (
						<NavLink
							key={tab.to}
							to={tab.to}
							end={tab.to === routePaths.dashboard}
							onClick={() => haptic.impact('light')}
							aria-current={active ? 'page' : undefined}
							className={cn(
								'tap-44 group relative flex min-w-[68px] flex-shrink-0 flex-col items-center justify-center gap-0.5 rounded-full px-2',
								'outline-none focus-visible:ring-2 focus-visible:ring-ring',
							)}
							style={{ scrollSnapAlign: 'center' }}
						>
							<span className="relative grid h-6 w-6 place-items-center">
								<Icon
									className={cn(
										'h-5 w-5 transition-colors',
										active ? 'text-primary' : 'text-muted-foreground',
									)}
									strokeWidth={active ? 2.2 : 1.7}
								/>
							</span>
							<span
								className={cn(
									'truncate text-[10px] leading-tight transition-colors',
									active
										? 'font-semibold text-primary'
										: 'font-medium text-muted-foreground',
								)}
							>
								{tab.label}
							</span>
						</NavLink>
					);
				})}
			</div>
		</nav>
	);
}
