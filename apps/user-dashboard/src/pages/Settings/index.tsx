import {
	Button,
	cn,
	FullScreenLoader,
	ScrollArea,
	Sheet,
	SheetContent,
	SheetTitle,
	SheetTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import { ChevronDown, Menu } from 'lucide-react';
import { lazy, Suspense, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';

const ClientSMS = lazy(() => import('./pages/ClientSms'));
const DynamicFieldDefinitions = lazy(
	() => import('./pages/DynamicFieldDefinitions'),
);
const LeadSource = lazy(() => import('./pages/LeadSource'));
const LeisureDays = lazy(() => import('./pages/LeisureDays'));
const ManagePlans = lazy(() => import('./pages/ManagePlans'));
const Rooms = lazy(() => import('./pages/Rooms'));
const Tags = lazy(() => import('./pages/Tags'));
const TransactionsTypesPage = lazy(() => import('./pages/TransactionsTypes'));
const GeneralSettings = lazy(() => import('./pages/GeneralSettings'));
const AutoCoin = lazy(() => import('./pages/AutoCoin'));
const Branches = lazy(() => import('./pages/Branches'));

const DEFAULT_TAB = 'general-settings';

export default function Settings() {
	const { t } = useTranslation();
	const [current, setCurrent] = useQueryState('current', parseAsString);
	const [drawerOpen, setDrawerOpen] = useState(false);

	const groups = useMemo(
		() => [
			{
				id: 'general',
				label: t('Umumiy'),
				items: [
					{
						value: 'general-settings',
						label: t('Tashkilot sozlamalari'),
						component: GeneralSettings,
					},
					{
						value: 'weekend',
						label: t('Dam olish kunlari'),
						component: LeisureDays,
					},
				],
			},
			{
				id: 'org',
				label: t('Tashkilot'),
				items: [
					{ value: 'branches', label: t('Filiallar'), component: Branches },
					{ value: 'rooms', label: t('Xonalar'), component: Rooms },
				],
			},
			{
				id: 'crm',
				label: t('Mijozlar'),
				items: [
					{
						value: 'lead-source',
						label: t('Mijoz manbalari'),
						component: LeadSource,
					},
					{
						value: 'auto-sms',
						label: t('SMS xabarlar'),
						component: ClientSMS,
					},
					{ value: 'tags', label: t('Taglar'), component: Tags },
				],
			},
			{
				id: 'finance',
				label: t('Moliya'),
				items: [
					{
						value: 'transaction-types',
						label: t('Tranzaksiya turlari'),
						component: TransactionsTypesPage,
					},
					{
						value: 'manage-plans',
						label: t('Rejalar boshqaruvi'),
						component: ManagePlans,
					},
					{
						value: 'auto-coin',
						label: t('Coin uchun cheklovlar'),
						component: AutoCoin,
					},
				],
			},
			{
				id: 'customization',
				label: t('Sozlash'),
				items: [
					{
						value: 'dynamic-field-definitions',
						label: t('Dinamik maydon'),
						component: DynamicFieldDefinitions,
					},
				],
			},
		],
		[t],
	);

	const allItems = useMemo(() => groups.flatMap((g) => g.items), [groups]);
	const activeValue =
		current && allItems.some((i) => i.value === current) ? current : DEFAULT_TAB;
	const activeItem =
		allItems.find((i) => i.value === activeValue) ?? allItems[0];
	const ActiveComponent = activeItem.component;

	const handleSelect = (value: string) => {
		setCurrent(value);
		setDrawerOpen(false);
	};

	const renderNav = (variant: 'desktop' | 'drawer') => (
		<nav
			role="tablist"
			aria-orientation="vertical"
			aria-label={t('Sozlamalar')}
			className={cn('flex flex-col gap-5', variant === 'desktop' ? 'p-3' : 'p-1')}
		>
			{groups.map((group) => (
				<div key={group.id} className="flex flex-col gap-0.5">
					<div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
						{group.label}
					</div>
					{group.items.map((item) => {
						const isActive = item.value === activeValue;
						return (
							<button
								key={item.value}
								id={`settings-tab-${item.value}`}
								type="button"
								role="tab"
								aria-selected={isActive}
								aria-controls="settings-tab-panel"
								onClick={() => handleSelect(item.value)}
								className={cn(
									'group relative flex w-full items-center rounded-md px-3 py-2 text-sm transition-colors duration-150',
									'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									isActive
										? 'bg-secondary text-foreground font-medium'
										: 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
								)}
							>
								<span
									aria-hidden="true"
									className={cn(
										'absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary transition-opacity',
										isActive ? 'opacity-100' : 'opacity-0',
									)}
								/>
								<span className="truncate text-left">{item.label}</span>
							</button>
						);
					})}
				</div>
			))}
		</nav>
	);

	return (
		<Wrapper>
			<div className="flex flex-col gap-3 md:flex-row md:items-start md:gap-5">
				<div className="md:hidden">
					<Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
						<SheetTrigger asChild>
							<Button
								variant="outline"
								className="w-full justify-between"
								aria-label={t('Sozlamalar bo‘limini tanlash')}
							>
								<span className="flex items-center gap-2 truncate">
									<Menu className="h-4 w-4 opacity-70" />
									<span className="truncate">{activeItem.label}</span>
								</span>
								<ChevronDown className="h-4 w-4 opacity-60" />
							</Button>
						</SheetTrigger>
						<SheetContent side="left" className="w-[85vw] max-w-xs p-0">
							<SheetTitle className="sr-only">{t('Sozlamalar')}</SheetTitle>
							<ScrollArea className="h-full">
								<div className="px-2 py-6">{renderNav('drawer')}</div>
							</ScrollArea>
						</SheetContent>
					</Sheet>
				</div>

				<aside className="hidden md:block md:w-[240px] md:shrink-0">
					<div className="sticky top-4 rounded-lg border border-border/60 bg-card/40 backdrop-blur-sm">
						<ScrollArea className="max-h-[calc(100vh-2rem)]">
							{renderNav('desktop')}
						</ScrollArea>
					</div>
				</aside>

				<section
					id="settings-tab-panel"
					role="tabpanel"
					aria-labelledby={`settings-tab-${activeItem.value}`}
					className="min-w-0 flex-1"
				>
					<Suspense fallback={<FullScreenLoader />}>
						<ActiveComponent />
					</Suspense>
				</section>
			</div>
		</Wrapper>
	);
}
