import {
	handleApiError,
	useRequestForDemoControllerBackfillTimeSlots,
} from '@esm-front/shared';
import {
	Button,
	cn,
	DynamicBreadcrumbs,
	FullScreenLoader,
	ScrollArea,
	Sheet,
	SheetContent,
	SheetTitle,
	SheetTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import { CalendarPlus, ChevronDown, Menu } from 'lucide-react';
import { Fragment, lazy, Suspense, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { parseAsString, useQueryState } from 'nuqs';

const SettingsList = lazy(() => import('./tabs/SettingsList'));
const BookingSpecialDays = lazy(() => import('./tabs/BookingSpecialDays'));
const VirtualRoles = lazy(() => import('./tabs/Roles'));
const ModeratorsPage = lazy(() => import('./tabs/Moderators'));
const GroupPaymentTypesView = lazy(() => import('./tabs/GroupPayments'));
const PaymentMethodsView = lazy(() => import('./tabs/PaymentMethods'));
const AddOnsView = lazy(() => import('./tabs/AddOns'));
const AutoCoinTypesView = lazy(() => import('./tabs/AutoCoinTypes'));
const SmsTemplatesView = lazy(() => import('./tabs/SmsTemplates'));
const AiModelsView = lazy(() => import('./tabs/AiModels'));
const AiActionsView = lazy(() => import('./tabs/AiActions'));
const CurrencyView = lazy(() => import('./tabs/Currency'));
const TransactionsTypesView = lazy(() => import('./tabs/TransactionsTypes'));
const SubjectsView = lazy(() => import('./tabs/Subjects'));
const LanguagesView = lazy(() => import('./tabs/Languages'));

const DEFAULT_TAB = 'settings';

const SettingsPage = () => {
	const [tab, setTab] = useQueryState('tab', parseAsString);
	const [drawerOpen, setDrawerOpen] = useState(false);
	const { t } = useTranslation();

	const { mutateAsync: backfillSlots, isPending: isBackfilling } =
		useRequestForDemoControllerBackfillTimeSlots({
			mutation: {
				onSuccess: () =>
					toast.success(t('Vaqt oraliqlarini yaratish boshlandi, biroz kuting')),
				onError: (err) => handleApiError(err),
			},
		});

	const groups = useMemo(
		() => [
			{
				id: 'general',
				label: t('Umumiy'),
				items: [
					{
						value: 'settings',
						label: t('Sozlamalar'),
						component: SettingsList,
					},
					{
						value: 'booking-special-days',
						label: t('Dam olish kunlari'),
						component: BookingSpecialDays,
					},
				],
			},
			{
				id: 'access',
				label: t('Foydalanuvchilar'),
				items: [
					{ value: 'roles', label: t('Rollar'), component: VirtualRoles },
					{
						value: 'moderators',
						label: t('Moderatorlar'),
						component: ModeratorsPage,
					},
				],
			},
			{
				id: 'finance',
				label: t('Moliya'),
				items: [
					{
						value: 'group-payment-types',
						label: t("Guruh to'lov turlari"),
						component: GroupPaymentTypesView,
					},
					{
						value: 'payment-methods',
						label: t("To'lov turlari"),
						component: PaymentMethodsView,
					},
					{
						value: 'transactions-types',
						label: t('Tranzaksiya turlari'),
						component: TransactionsTypesView,
					},
					{
						value: 'currency',
						label: t('Valyutalar'),
						component: CurrencyView,
					},
				],
			},
			{
				id: 'services',
				label: t('Xizmatlar'),
				items: [
					{
						value: 'add-ons',
						label: t("Qo'shimcha xizmatlar"),
						component: AddOnsView,
					},
					{
						value: 'auto-coin-types',
						label: t('Avtomatik coin turlari'),
						component: AutoCoinTypesView,
					},
				],
			},
			{
				id: 'communication',
				label: t('Aloqa'),
				items: [
					{
						value: 'sms-templates',
						label: t('Sms shablonlar'),
						component: SmsTemplatesView,
					},
					{
						value: 'ai-models',
						label: t('Ai Modellar'),
						component: AiModelsView,
					},
					{
						value: 'ai-actions',
						label: t('AI Sozlamalari'),
						component: AiActionsView,
					},
				],
			},
			{
				id: 'education',
				label: t("Ta'lim"),
				items: [
					{
						value: 'subjects',
						label: t('Fanlar'),
						component: SubjectsView,
					},
					{
						value: 'languages',
						label: t('Tillar'),
						component: LanguagesView,
					},
				],
			},
		],
		[t],
	);

	const allItems = useMemo(() => groups.flatMap((g) => g.items), [groups]);
	const activeValue =
		tab && allItems.some((i) => i.value === tab) ? tab : DEFAULT_TAB;
	const activeItem =
		allItems.find((i) => i.value === activeValue) ?? allItems[0];
	const ActiveComponent = activeItem.component;

	const handleSelect = (value: string) => {
		setTab(value);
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
		<Fragment>
			<div className="m-4 flex flex-wrap items-center justify-between gap-3">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Sozlamalar'),
							link: '/settings',
						},
					]}
				/>
				<Button
					type="button"
					variant="outline"
					onClick={() => backfillSlots()}
					loading={isBackfilling}
					title={t('30 kunlik vaqt oraliqlarini hozir yaratadi')}
				>
					<CalendarPlus className="mr-1 h-4 w-4" />
					{t('Vaqt oraliqlarini yaratish')}
				</Button>
			</div>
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
		</Fragment>
	);
};

export default SettingsPage;
