import {
	CreatorType,
	type SmsTemplatesControllerGetSmsTemplatesByFilterParams,
	useSmsTemplatesControllerGetSmsTemplatesByFilter,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { DataTable, Pagination } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { TemplatesType } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { AxiosError } from 'axios';
import { MessageCircleCode } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { MobileTemplates } from './_components/mobile-templates';
import TemplatesHeader from './_components/templates-header';
import { templatesColumns } from './_components/templates-table/templates-columns';

const SmsTemplates = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { page, take } = usePagination();
	const { userData } = useUserStore();

	const query = {
		creator_type: CreatorType.CLIENT,
		page,
		take,
		branch_id: userData?.active_branch_id!,
	};

	const { data, isLoading, error } =
		useSmsTemplatesControllerGetSmsTemplatesByFilter<APIResponse<TemplatesType>>(
			query as SmsTemplatesControllerGetSmsTemplatesByFilterParams,
			{
				query: {
					queryKey: ['client-sms-templates', query],
					enabled: !!userData?.active_branch_id,
					staleTime: 60 * 60 * 1000, // 1 hour
					refetchOnWindowFocus: true,
					gcTime: 60 * 60 * 1000, // 1 hour
				},
			},
		);

	const { columns } = templatesColumns();

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<div className="space-y-4">
			<TemplatesHeader total={data?.meta?.total || 0} />
			<DataTable
				columns={columns}
				isLoading={isLoading}
				onRowClick={(row) => {
					navigate(`/settings/client-sms/sms-templates/create/?id=${row.id}`);
				}}
				responsiveComponent={<MobileTemplates data={data?.data!} />}
				empty={{
					subtitle: t("Siz hali hech qanday shablon qo'shmagansiz"),
					title: t("Shablonlar ro'yxati mavjud emas"),
					icon: (
						<div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/50 border border-border/40">
							<MessageCircleCode className="h-6 w-6 text-muted-foreground" />
						</div>
					),
				}}
				data={data ? data?.data : []}
			/>

			<Pagination total={data?.meta?.total} />
		</div>
	);
};

export default SmsTemplates;
