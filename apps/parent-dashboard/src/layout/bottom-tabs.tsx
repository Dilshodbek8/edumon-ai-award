import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router-dom';
import { Icon, type IconName } from '../components/ui/icon';
import { useApp } from '../store/app-store';
import { haptic } from '@esm-front/shared/utils';

interface Tab {
	to: string;
	label: string;
	icon: IconName;
	/** Show a pulsing dot on the icon when the active child carries debt. */
	indicator?: 'debt';
}

export function BottomTabs() {
	const { t } = useTranslation();
	const { debtState } = useApp();
	const location = useLocation();
	const hasDebt = debtState === 'debt';

	const scrollerRef = useRef<HTMLDivElement | null>(null);

	// Bildirishnomalar (notifications) stays only in the header bell where
	// the badge already lives. The bar overflows horizontally to fit the
	// rest — including Profil — so every page is reachable from the bar.
	const tabs: Tab[] = [
		{ to: '/', label: t('Bosh sahifa'), icon: 'home' },
		{ to: '/schedule', label: t('Jadval'), icon: 'calendar' },
		{ to: '/homework', label: t('Vazifalar'), icon: 'doc' },
		{ to: '/progress', label: t('Natijalar'), icon: 'chart' },
		{
			to: '/finance',
			label: t('Moliya'),
			icon: 'wallet',
			indicator: hasDebt ? 'debt' : undefined,
		},
		{ to: '/profile', label: t('Profil'), icon: 'user' },
	];

	// Keep the active tab visible when the bar has overflowed. On route
	// change, smooth-scroll it into the centre of the visible viewport so
	// the user always sees what page they're on plus neighbours on both
	// sides as a discoverability cue.
	//
	// Querying the live DOM via [aria-current="page"] (which NavLink sets
	// automatically) avoids the previous ref-callback race: that pattern
	// wrote `activeRef.current = node` for every NavLink during every
	// render in unspecified order, so on a fast route swap the ref could
	// be overwritten with the unmounting link's node and produce a stale
	// scrollIntoView target. The query runs post-commit, after React has
	// reconciled aria-current, so there's exactly one match.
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

	return (
		<nav
			aria-label={t('Asosiy navigatsiya')}
			className="md:hidden fixed z-40 overflow-hidden"
			style={{
				left: 'max(var(--safe-left, 0px), 14px)',
				right: 'max(var(--safe-right, 0px), 14px)',
				bottom: 'calc(var(--safe-bottom) + var(--tab-bar-gap, 12px))',
				height: 'var(--tab-bar-h, 60px)',
				borderRadius: 9999,
				background: 'var(--bottom-tabs-bg)',
				backdropFilter: 'blur(22px) saturate(160%)',
				WebkitBackdropFilter: 'blur(22px) saturate(160%)',
				border: '1px solid var(--hairline-strong)',
				boxShadow: 'var(--tab-bar-shadow)',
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
				{tabs.map((tab) => (
					<NavLink
						key={tab.to}
						to={tab.to}
						end={tab.to === '/'}
						onClick={() => haptic.impact('light')}
						className="tap-44 group relative flex min-w-[68px] flex-shrink-0 flex-col items-center justify-center gap-0.5 rounded-full px-2 outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--neon-border-strong)]"
						style={{ scrollSnapAlign: 'center' }}
					>
						{({ isActive }) => (
							<>
								<span className="relative grid h-6 w-6 place-items-center">
									<Icon
										name={tab.icon}
										size={20}
										color={isActive ? 'var(--neon)' : 'var(--ink-2)'}
										strokeWidth={isActive ? 2.2 : 1.7}
									/>
									{tab.indicator === 'debt' && (
										<span
											aria-hidden="true"
											className="pulse-soft absolute -right-1 -top-0.5 h-2 w-2 rounded-full"
											style={{
												background: 'var(--danger)',
												boxShadow: '0 0 6px var(--danger)',
											}}
										/>
									)}
								</span>
								<span
									className="truncate text-[10px] leading-tight transition-colors"
									style={{
										color: isActive ? 'var(--neon)' : 'var(--ink-2)',
										fontWeight: isActive ? 600 : 500,
									}}
								>
									{tab.label}
								</span>
							</>
						)}
					</NavLink>
				))}
			</div>
		</nav>
	);
}
