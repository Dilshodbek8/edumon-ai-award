import { smsIntegrationControllerGetTemplatesList } from '@esm-front/shared';
import { DataTable } from '@esm-front/shared-ui';
import type {
	TEskizTemplateList,
	TEskizTemplatesListResult,
} from '@esm-front/shared/types';
import { useQuery } from '@tanstack/react-query';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { Database } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import eskizTemplatesCols from './components/eskiz-templates-cols';

const EskizSmsTemplates = () => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const orgId = userData?.active_org_id;

	const { data, isLoading, error } = useQuery<TEskizTemplateList[], Error>({
		queryKey: ['eskiz-sms-templates', { organization_id: orgId }],
		queryFn: async () => {
			const res = (await smsIntegrationControllerGetTemplatesList({
				organization_id: orgId!,
			})) as unknown as TEskizTemplatesListResult;
			return res?.templates?.result ?? [];
		},
		enabled: !!orgId,
	});

	const cols = eskizTemplatesCols();

	return (
		<div className="flex flex-col gap-4">
			<header className="flex items-center justify-between">
				<div className="flex flex-col gap-0.5">
					<h3 className="text-base font-medium text-foreground">
						{t('Eskiz shablonlari')}
					</h3>
					<p className="text-xs text-muted-foreground">
						{t('Eskiz provayderida tasdiqlangan shablonlar ro‘yxati')}
					</p>
				</div>
			</header>

			{error ? (
				<div
					role="alert"
					className="rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
				>
					{error.message || t('Xatolik yuz berdi')}
				</div>
			) : (
				<DataTable
					columns={cols}
					isLoading={isLoading}
					data={data ?? []}
					empty={{
						title: t('Shablonlar topilmadi'),
						subtitle: t(
							'Eskiz hisobingizda hali tasdiqlangan shablonlar mavjud emas',
						),
						icon: (
							<div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border/40 bg-muted/50">
								<Database className="h-6 w-6 text-muted-foreground" />
							</div>
						),
					}}
				/>
			)}
		</div>
	);
};

export default EskizSmsTemplates;
