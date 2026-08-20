import { DynamicBreadcrumbs, Wrapper } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import ConversionOverviewChartsByManager from './components/conversion-overview-by-manager';
import ConversionOverviewChartsBySource from './components/conversion-overview-by-source';
import LeadKpiCards from './components/lead-kpi-cards';
import LeadVelocity from './components/lead-velocity/lead-velocity-analysis';
import StatsFilter from './layout/stats-filter';

export default function LeadboardStats() {
	const { t } = useTranslation();

	return (
		<>
			<div className="m-4 flex items-center justify-between">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Mijozlar statistikasi'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>

			<Wrapper>
				<header className="flex lg:items-center justify-between md:flex-row flex-col gap-2 items-start">
					<h1 className="lg:text-xl text-lg font-semibold">
						{t('Mijozlar statistikasi')}
					</h1>
					<StatsFilter />
				</header>

				<div className="flex flex-col gap-2 h-full my-2 w-full">
					<LeadKpiCards />
					<div className="flex flex-col gap-3">
						<ConversionOverviewChartsBySource />
						<ConversionOverviewChartsByManager />
					</div>
					<LeadVelocity title={t("Mijozlar o'sish tahlili")} />
				</div>
			</Wrapper>
		</>
	);
}
