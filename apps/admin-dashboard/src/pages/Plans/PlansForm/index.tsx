import { useSubscriptionControllerFindOnePlan } from '@esm-front/shared';
import { DynamicBreadcrumbs, FullScreenLoader } from '@esm-front/shared-ui';
import type { TPlanType } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { PlansForm } from './components/plans-form';

export default function PlansFormPage() {
	const { t } = useTranslation();

	const [id] = useQueryState('id', parseAsString);
	const { data, isLoading } = useSubscriptionControllerFindOnePlan<TPlanType>(
		id!,
		{
			query: {
				enabled: !!id,
			},
		},
	);

	if (isLoading) return <FullScreenLoader />;

	return (
		<>
			<div className="p-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: '/plans',
							title: t("Tariflar ro'yhati"),
						},
						{
							title: id ? t('Tarifni tahrirlash') : t("Yangi tarif qo'shish"),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<PlansForm plan={data!} />
		</>
	);
}
