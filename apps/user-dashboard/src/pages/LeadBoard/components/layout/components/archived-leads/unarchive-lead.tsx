import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	handleApiError,
	type UnArchiveLeadDto,
	useLeadBoardControllerGetFilteredLeadBoardInfo,
	useLeadBoardControllerGetLeadBoardSection,
	useLeadBoardControllerUnArchiveLead,
} from '@esm-front/shared';
import {
	Button,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type {
	EntType,
	LeadColumnType,
	SectionType,
} from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArchiveRestore, Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { z } from 'zod';
import { queryClient } from '../../../../../../main';
import useUserStore from '../../../../../../store/useUserDataStore';
import useLeadBoardData from '../../../store/useLeadBoardData';
import useStaffsData from '../../../store/useStaffsData';

type Props = {
	lead: EntType;
};

const UnArchiveLead = ({ lead }: Props) => {
	const { t } = useTranslation();
	const [isOpen, setIsOpen] = useState<boolean>(false);
	const { userData } = useUserStore();
	const { mutateAsync: leadBoardFilterForInvalidateSections } =
		useLeadBoardControllerGetFilteredLeadBoardInfo();
	const { mutateAsync, isPending } = useLeadBoardControllerUnArchiveLead();
	const { staffs } = useStaffsData();
	const { setColumns } = useLeadBoardData();

	const {
		data: leadSections,
		isLoading: isLoadingSection,
		refetch,
	} = useLeadBoardControllerGetLeadBoardSection<Array<SectionType>>(
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				enabled: !!isOpen,
				queryKey: [
					'lead-sections',
					{
						branch_id: userData?.active_branch_id as string,
					},
				],
			},
		},
	);

	const [resetKey, setResetKey] = useState<number>(0);

	const unArchiveEntitySchema = z.object({
		lead_section_id: z.string({ required_error: t('Majburiy maydon') }),
		manager_id: z.string({ required_error: t('Majburiy maydon') }),
	});

	const form = useForm<z.infer<typeof unArchiveEntitySchema>>({
		resolver: zodResolver(unArchiveEntitySchema),
		mode: 'onChange',
	});

	const staffsOptions = useMemo(() => {
		if (!Array.isArray(staffs) || staffs?.length === 0) return [];
		return staffs?.map((staff) => ({
			label: `${staff?.first_name} ${staff?.last_name}`,
			value: staff?.id,
		}));
	}, [staffs]);

	const sectionOptions = useCreateSelectOptions(leadSections, {
		labelKey: 'title',
		valueKey: 'id',
	});

	function onSubmit(data: z.infer<typeof unArchiveEntitySchema>) {
		const payload: UnArchiveLeadDto = {
			lead_id: lead.id,
			lead_section_id: data?.lead_section_id!,
			manager_id: data?.manager_id!,
		};
		mutateAsync(
			{ data: payload },
			{
				onSuccess: () => {
					leadBoardFilterForInvalidateSections(
						{
							// @ts-expect-error TODO: this API is used for invalidate leadboard columns
							data: {
								branch_id: userData?.active_branch_id as string,
								dynamic_field_filters: [],
								manager_id: data?.manager_id,
							},
						},
						{
							onSuccess: (res) => {
								const columns = res as unknown as { data: Array<LeadColumnType> };
								setColumns(columns?.data);
								toast.success(t("Arxivdan muvaffaqiyatli o'chirildi"));
								setResetKey((prev) => prev + 1);
								queryClient.invalidateQueries({ queryKey: ['archived-lists'] });
								setIsOpen(false);
							},
							onError: (err) => handleApiError(err),
						},
					);
				},
				onError: (error) => handleApiError(error),
			},
		);
	}

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: form?.formState?.isDirty,
		onConfirm: ({ modalState }) => {
			setIsOpen(modalState);
			form.reset();
		},
	});

	return (
		<Dialog open={isOpen} onOpenChange={(open) => handleStateChange(open)}>
			<DialogTrigger asChild>
				<Button
					title="restore lead"
					size="icon"
					variant="outline"
					className="size-8"
				>
					<ArchiveRestore className="size-4" />
				</Button>
			</DialogTrigger>
			<DialogContent className="w-96">
				<DialogHeader className="flex flex-col items-center justify-center">
					<div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-200 p-4">
						<Play width={24} height={24} color="#079455" />
					</div>
					<DialogTitle>{t('Faollashtirish')}</DialogTitle>
					<DialogDescription>
						{t('Mijozni faollashtirishni xoxlaysizmi?')}
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)}>
						<div className="my-2 flex flex-col gap-4">
							<FormField
								name="lead_section_id"
								control={form.control}
								render={({ field }) => {
									return (
										<FormItem>
											<FormLabel htmlFor="lead-sections" isRequired>
												{t("Bo'lim")}
											</FormLabel>
											<FormControl>
												<ReactSelect
													id="lead-sections"
													value={field.value!}
													onChange={field.onChange}
													isSearchable={true}
													refetchAfterRedirect={refetch}
													isClearable
													isLoading={isLoadingSection}
													key={resetKey + 1}
													options={sectionOptions}
													placeholder={t("Bo'limni tanlang")}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>

							<FormField
								name="manager_id"
								control={form.control}
								render={({ field }) => {
									return (
										<FormItem>
											<FormLabel htmlFor="manager" isRequired>
												{t('Menejer')}
											</FormLabel>
											<FormControl>
												<ReactSelect
													id="manager"
													value={field.value!}
													onChange={field.onChange}
													isSearchable={true}
													isClearable
													key={resetKey + 1}
													options={staffsOptions}
													placeholder={t('Menejerni tanlang')}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>
						</div>

						<DialogFooter className="mt-2 grid grid-cols-2">
							<Button onClick={() => setIsOpen(false)} variant="outline" type="button">
								{t('Bekor qilish')}
							</Button>
							<Button
								className="rounded-lg bg-green-500 hover:bg-green-400"
								disabled={!form.formState.isValid || !form.formState.isDirty}
								type="submit"
								loading={isPending}
							>
								{t('Albatta')}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default UnArchiveLead;
