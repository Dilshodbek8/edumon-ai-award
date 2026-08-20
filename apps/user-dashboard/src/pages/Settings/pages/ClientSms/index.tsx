import {
	SMSProviders,
	useSmsIntegrationControllerGetSmsIntegrationByFilter,
} from '@esm-front/shared';
import { cn, FullScreenLoader } from '@esm-front/shared-ui';
import type { SmsIntegration } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useSmsIntegrationStore } from './store/eskiz-sms-integration';
import AutoSMSForm from './views/AutoSms/auto-sms-form';
import EskizSmsTemplates from './views/EskizSmsTemplates';
import SmsTemplates from './views/SmsTemplates';

const DEFAULT_INNER = 'auto-sms';

const ClientSMS = () => {
	const { t } = useTranslation();
	const [inner, setInner] = useQueryState('inner', parseAsString);
	const { userData } = useUserStore();
	const setIntegrations = useSmsIntegrationStore(
		(state) => state.setIntegrations,
	);

	const { data, isLoading } =
		useSmsIntegrationControllerGetSmsIntegrationByFilter<Array<SmsIntegration>>(
			{
				organization_id: userData?.active_org_id!,
			},
			{
				query: {
					enabled: !!userData?.active_org_id,
					queryKey: [
						'sms/integration',
						{ organization_id: userData?.active_org_id },
					],
				},
			},
		);

	const hasEskizIntegration = data?.some(
		(integration) => integration.provider === SMSProviders.ESKIZ,
	);

	useEffect(() => {
		if (data) {
			setIntegrations(data);
		}
	}, [data]);

	const segments = useMemo(() => {
		const items: Array<{
			value: string;
			label: string;
			component: React.ComponentType;
		}> = [
			{
				value: 'auto-sms',
				label: t('Auto SMS xabarlar'),
				component: AutoSMSForm,
			},
			{
				value: 'sms-templates',
				label: t('SMS shablonlar'),
				component: SmsTemplates,
			},
		];
		if (hasEskizIntegration) {
			items.push({
				value: 'eskiz-sms-templates',
				label: t('Eskiz shablonlari'),
				component: EskizSmsTemplates,
			});
		}
		return items;
	}, [hasEskizIntegration, t]);

	if (isLoading) {
		return <FullScreenLoader />;
	}

	const activeValue =
		inner && segments.some((s) => s.value === inner) ? inner : DEFAULT_INNER;
	const ActiveView =
		segments.find((s) => s.value === activeValue)?.component ??
		segments[0].component;

	return (
		<div className="flex flex-col gap-5">
			<div
				role="tablist"
				aria-label={t('SMS xabarlar bo‘limlari')}
				className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border/60 bg-card/40 p-1 backdrop-blur-sm"
			>
				{segments.map((segment) => {
					const isActive = segment.value === activeValue;
					return (
						<button
							key={segment.value}
							type="button"
							role="tab"
							aria-selected={isActive}
							onClick={() => setInner(segment.value)}
							className={cn(
								'whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition-all duration-150',
								'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
								isActive
									? 'bg-primary text-primary-foreground shadow-sm font-medium'
									: 'text-muted-foreground hover:text-foreground',
							)}
						>
							{segment.label}
						</button>
					);
				})}
			</div>

			<div role="tabpanel">
				<ActiveView />
			</div>
		</div>
	);
};

export default ClientSMS;
