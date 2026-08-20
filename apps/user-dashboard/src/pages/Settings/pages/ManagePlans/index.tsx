import { useDeviceWidth } from '@esm-front/shared/hooks';
import { useSubscriptionControllerFindSubscriptionByOrgId } from '@esm-front/shared';
import {
	cn,
	EmptyPlaceholder,
	FullScreenLoader,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import type { OrgSubscriptionType } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { PodcastIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import Billing from './components/billing';
import PlanManagement from './components/plan-management';
import PlanUsage from './components/plan-usage';

export default function ManagePlans() {
	const { t } = useTranslation();

	const { userData } = useUserStore();
	const { isMobile } = useDeviceWidth();
	const [active] = useQueryState('active', parseAsString);
	const [current, setCurrent] = useState(active || 'usage');

	const { data, isLoading, error } =
		useSubscriptionControllerFindSubscriptionByOrgId<OrgSubscriptionType>(
			userData?.active_org_id!,
			{
				query: {
					enabled: !!userData?.active_org_id,
				},
			},
		);

	const planContent = [
		{
			title: t('Foydalanish'),
			content: <PlanUsage subscription={data ? [data] : []} />,
			value: 'usage',
		},
		{
			title: t('Rejani boshqarish'),
			content: <PlanManagement subscription={data ? [data] : []} />,
			value: 'plan-management',
		},
		{
			title: t('Hisob kitob'),
			content: <Billing subscription={data ? [data] : []} />,
			value: 'billing',
		},
	];

	if (isLoading) return <FullScreenLoader />;

	if (error || !data) {
		return (
			<EmptyPlaceholder className="shadow-none border-none">
				<EmptyPlaceholder.Icon icon={<PodcastIcon />} />
				<EmptyPlaceholder.Title>
					{t('Tashkilotda obuna rejalari faol emas')}
				</EmptyPlaceholder.Title>
				<EmptyPlaceholder.Description>
					{t('Ushbu tashkilotda yangi tashkiliy rejani yaratish bilan boshlang')}
				</EmptyPlaceholder.Description>
			</EmptyPlaceholder>
		);
	}
	return (
		<Tabs
			orientation={isMobile ? 'horizontal' : 'vertical'}
			value={current}
			onValueChange={setCurrent}
			className={cn('w-full lg:flex items-start gap-4 justify-center block')}
		>
			<TabsList className={cn('lg:grid grid-cols-1 h-fit w-max gap-1')}>
				{planContent.map((tab) => (
					<TabsTrigger
						key={tab.title}
						value={tab.value}
						className="py-1.5 text-left lg:text-base text-sm"
					>
						{tab.title}
					</TabsTrigger>
				))}
			</TabsList>

			<div className="flex-1 w-full">
				{planContent.map((tab) => (
					<TabsContent key={tab.value} className="flex-1 w-full" value={tab.value}>
						{tab.content}
					</TabsContent>
				))}
			</div>
		</Tabs>
	);
}
