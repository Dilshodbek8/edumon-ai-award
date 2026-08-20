import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useLeadBoardControllerGetLeadBoardSection,
	useLeadBoardControllerImportLeadsFromExcell,
} from '@esm-front/shared';
import {
	Button,
	DataTable,
	Form,
	FormControl,
	FormField,
	FormItem,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { LeadSections } from '@esm-front/shared/types';
import { correctPhoneNumber } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserRoundCheck } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../../store/useUserDataStore';
import useLeaderboardRefresh from '../../../store/useLeaderboardRefresh';
import { useUploadedLeadsCols } from '../../hooks/use-uploaded-leads-cols';
import {
	uploadExcellLeadsSchema,
	type UploadExcellLeadsSchema,
} from '../../schema/upload-excell-leads';

export type TEntFileResult = {
	Ismi: string;
	Familyasi: string;
	Email: string;
	Tel: string;
	'Telegram account': string;
};

type Props = {
	data: TEntFileResult[];
	onCancel: () => void;
	handleClose: () => void;
};

const ExcellUploadedLeadsDataTable: React.FC<Props> = ({
	data,
	onCancel,
	handleClose,
}) => {
	const { t } = useTranslation();
	const createLeadFromExell = useLeadBoardControllerImportLeadsFromExcell();

	const { userData } = useUserStore();
	const { refresh: triggerLeaderboardRefresh } = useLeaderboardRefresh();

	const form = useForm<UploadExcellLeadsSchema>({
		resolver: zodResolver(uploadExcellLeadsSchema(t)),
		mode: 'onChange',
	});

	const {
		handleSubmit,
		formState: { errors },
	} = form;

	const {
		data: leadSections,
		isLoading: isLoadingSection,
		refetch: refetchLeadSections,
	} = useLeadBoardControllerGetLeadBoardSection<Array<LeadSections>>(
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: ['lead-sections', { branch_id: userData?.active_branch_id }],
			},
		},
	);

	const sectionOptions = useCreateSelectOptions(leadSections, {
		valueKey: 'id',
		labelKey: 'title',
	});

	const { cols, hasErrors } = useUploadedLeadsCols();

	// Tracking validation errors
	useEffect(() => {
		for (const key in errors) {
			if (errors[key as keyof typeof errors]) {
				toast.error(errors[key as keyof typeof errors]?.message);
			}
		}
	}, [errors]);

	const onSubmit = (submitData: UploadExcellLeadsSchema) => {
		const formattedLeads = data?.map((lead: TEntFileResult) => {
			const phoneNumber = correctPhoneNumber(String(lead.Tel || ''));
			return {
				name: lead.Ismi,
				surname: lead.Familyasi,
				phone_number: phoneNumber.replace(/\s/g, ''),
				email: lead.Email,
			};
		});

		createLeadFromExell.mutateAsync(
			{
				data: {
					leads: formattedLeads,
					section_id: submitData.section_id,
				},
			},
			{
				onSuccess: (_data) => {
					toast.success(t('Muvaffaqiyatli yaratildi'));
					// Import doesn't emit leadboard_update; nudge the SSE stream to
					// reconnect and re-fetch the leaderboard.
					triggerLeaderboardRefresh();
					handleClose();
				},
				onError: (error) => {
					handleApiError(error);
				},
			},
		);
	};

	return (
		<div className="flex flex-col gap-3 max-h-500 overflow-y-auto">
			<Form {...form}>
				<form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
					<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-2 md:flex-nowrap">
						<div className="responsive-mobile:mb-2 flex items-center gap-x-2 flex-wrap">
							<h1 className="font-medium lg:text-lg text-base">
								{t("Yuklangan ma'lumotlar")}
							</h1>
							<span
								className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
								aria-live="polite"
							>
								{data.length
									? `${data.length} ${t('mijozlar')}`
									: `${t('Mavjud emas')}`}
							</span>
						</div>
						<div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
							<Form {...form}>
								<form onSubmit={handleSubmit(onSubmit)} className="w-full">
									<FormField
										name="section_id"
										control={form.control}
										render={({ field }) => {
											return (
												<FormItem>
													<FormControl>
														<ReactSelect
															{...field}
															inputId="section_id"
															className="min-w-72"
															options={sectionOptions}
															isLoading={isLoadingSection}
															isSearchable={true}
															isClearable={true}
															placeholder={t("Bo'limni tanlang")}
															refetchAfterRedirect={refetchLeadSections}
														/>
													</FormControl>
												</FormItem>
											);
										}}
									/>
								</form>
							</Form>
						</div>
					</header>
					<DataTable
						columns={cols}
						data={data || []}
						empty={{
							icon: <UserRoundCheck />,
							title: t("Mijozlar ro'yhati mavjud emas"),
							subtitle: t("Hali hech qanday mijoz qo'shilmagan"),
						}}
					/>
					<div className="flex justify-end gap-2">
						<Button
							type="reset"
							variant={'outline'}
							className="rounded-lg"
							onClick={onCancel}
						>
							{t('Bekor qilish')}
						</Button>
						<Button
							loading={createLeadFromExell?.isPending}
							className="rounded-lg"
							disabled={hasErrors}
						>
							{t('Saqlash')}
						</Button>
					</div>
				</form>
			</Form>
		</div>
	);
};

export default ExcellUploadedLeadsDataTable;
