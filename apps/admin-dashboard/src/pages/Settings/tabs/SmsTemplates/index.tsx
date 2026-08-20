import { parseAsString, useQueryState } from 'nuqs';
import {
	CreatorType,
	type SmsTemplateType,
	useSmsTemplatesControllerGetSmsTemplatesByFilter,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { Button, DataTable, Form, Pagination } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { TemplatesType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageCircleCode } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { MobileTemplates } from './_components/mobile-templates';
import SmsTemplatesRefiner from './_components/sms-templates-refiner';
import TemplatesHeader from './_components/templates-header';
import { templatesColumns } from './_components/templates-table/templates-columns';
import smsTemplatesRefinerSchema, {
	type SmsTemplatesRefinerSchema,
} from './schema';

export default function SmsTemplatesPage() {
	const { page, take } = usePagination();
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [smsTemplateType, setSmsTemplateType] = useQueryState('sms_template_type', parseAsString);

	const hasRefinerParams = [smsTemplateType].some(Boolean);

	const [refinerOpen, setRefinerOpen] = useState<boolean>(
		hasRefinerParams || false,
	);

	const queryOptions = {
		page,
		take,
		creator_type: CreatorType.ADMINISTRATION,
		sms_template_type: smsTemplateType as SmsTemplateType,
	};

	// API
	const { data, isLoading, error } =
		useSmsTemplatesControllerGetSmsTemplatesByFilter<APIResponse<TemplatesType>>(
			queryOptions,
			{
				query: {
					queryKey: ['sms-templates', queryOptions],
				},
			},
		);

	const refinerSchema = smsTemplatesRefinerSchema();

	const refiner = useForm<SmsTemplatesRefinerSchema>({
		resolver: zodResolver(refinerSchema),
		defaultValues: {
			sms_template_type: undefined,
		},
	});

	useEffect(() => {
		refiner.reset({
			sms_template_type: smsTemplateType as SmsTemplateType,
		});
	}, [smsTemplateType]);

	const { columns } = templatesColumns();

	const resetRefiner = () => {
		setSmsTemplateType(null);
		setRefinerOpen(false);
	};

	return (
		<div className="flex flex-col gap-2">
			<TemplatesHeader
				total={data?.meta?.total!}
				setRefinerOpen={setRefinerOpen}
			/>
			<Form {...refiner}>
				{refinerOpen && <SmsTemplatesRefiner resetRefiner={resetRefiner} />}
			</Form>
			<DataTable
				columns={columns}
				isLoading={isLoading}
				onRowClick={(row) => {
					navigate(`/settings/sms-templates/create/?id=${row.id}`);
				}}
				responsiveComponent={<MobileTemplates data={data?.data!} />}
				empty={{
					subtitle: t("Siz hali hech qanday shablon qo'shmagansiz"),
					title: t("Shablonlar ro'yxati mavjud emas"),
					icon: (
						<Button
							variant="outline"
							size="icon"
							className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
						>
							<MessageCircleCode className="h-6 w-6" />
						</Button>
					),
				}}
				data={data ? data?.data : []}
			/>

			<Pagination total={data?.meta?.total} />
		</div>
	);
}
