import { parseAsString, useQueryState } from 'nuqs';
import {
	handleApiError,
	useOrgStaffControllerGetOrgStaff,
	useTeacherReplacementControllerGetSingleTeacherReplacementData,
	useTeacherReplacementControllerUpdateSingleTeacherReplacementData,
	type CreateTeacherReplacementDto,
} from '@esm-front/shared';
import {
	Button,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	FlexibleDateRangePicker,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Loader,
	ReactSelect,
	Textarea,
	useFormConfirmationHandler,
	type OptionType,
} from '@esm-front/shared-ui';
import type { StaffType, TTeacherReplacement } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { queryClient } from '../../../../../../../main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { isPast } from 'date-fns';
import { useEffect, useMemo, type Dispatch, type SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { attendanceAssignTeacherSchemaType } from '../_schema';

interface Props {
	open: boolean;
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function AssignTeacherActionsModal({ open, setOpen }: Props) {
	const form = useFormContext<attendanceAssignTeacherSchemaType>();
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const params = useParams();
	const [teacherId, setTeacherId] = useQueryState('teacher_id', parseAsString);
	const updateMutation =
		useTeacherReplacementControllerUpdateSingleTeacherReplacementData();

	const {
		control,
		handleSubmit,
		formState: { isDirty },
	} = form;

	const {
		data: singleTeacherReplacement,
		isLoading: singleTeacherReplacementLoading,
	} =
		useTeacherReplacementControllerGetSingleTeacherReplacementData<TTeacherReplacement>(
			teacherId as string,
			{
				query: {
					enabled: !!teacherId,
				},
			},
		);

	const fromDatePassed = singleTeacherReplacement?.from_date
		? isPast(new Date(singleTeacherReplacement.from_date))
		: false;

	const staffQueryParams = {
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		branch_id: userData?.active_branch_id as string,
		org_id: userData?.active_org_id as string,
	};

	const { data, isLoading, refetch } = useOrgStaffControllerGetOrgStaff<
		Array<StaffType>
	>(staffQueryParams, {
		query: {
			enabled: !!userData?.active_branch_id,
			queryKey: ['org-staff', staffQueryParams],
		},
	});

	useEffect(() => {
		form.reset({
			date: {
				from: singleTeacherReplacement?.from_date
					? new Date(singleTeacherReplacement?.from_date!)
					: undefined,
				to: singleTeacherReplacement?.to_date
					? new Date(singleTeacherReplacement?.to_date!)
					: undefined,
			},
			description: singleTeacherReplacement?.description,
			substitute_teacher_id: singleTeacherReplacement?.substitute_teacher_id,
			is_salary_transferred: singleTeacherReplacement?.is_salary_transferred,
		});
	}, [teacherId, singleTeacherReplacement]);

	const filteredTeachers = useMemo(() => {
		if (!Array.isArray(data) || !data) return [];
		return data?.filter(
			(item) => item?.id !== singleTeacherReplacement?.original_teacher_id,
		);
	}, [data, singleTeacherReplacement]);

	const substituteTeacherOptions = useMemo(() => {
		if (!filteredTeachers || filteredTeachers?.length === 0) return [];
		return filteredTeachers?.map((item) => ({
			label: `${item?.first_name} ${item?.last_name}`,
			value: item?.id,
		}));
	}, [filteredTeachers]);

	function onSubmit(data: attendanceAssignTeacherSchemaType) {
		const payload: CreateTeacherReplacementDto = {
			created_by: userData?.worker_id!,
			from_date: data.date?.from?.toISOString() as string,
			group_id: params.id!,
			is_salary_transferred: data.is_salary_transferred,
			original_teacher_id: singleTeacherReplacement?.original_teacher_id as string,
			substitute_teacher_id: data.substitute_teacher_id,
			to_date: data.date?.to?.toISOString() as string,
			description: data.description!,
		};
		updateMutation.mutate(
			{ data: payload, id: teacherId! },
			{
				onSuccess: () => {
					setOpen(false);
					toast.success(t('Muvaffaqiyatli almashtirildi'));
					setTeacherId(null);
					form.reset();
					queryClient.invalidateQueries({
						queryKey: ['teacher-replacement'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setTeacherId(null);
			setOpen(modalState);
			handleSubmit(onSubmit);
		},
	});

	return (
		<Dialog open={open} onOpenChange={handleStateChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="text-lg font-semibold">
						{t("Tayinlangan o'qituvchi")}
					</DialogTitle>
					<DialogDescription className="text-sm">
						{t("Bu yerdan almashtirilgan o'qtuvchini o'zgartirishingiz mumkin")}
					</DialogDescription>
				</DialogHeader>

				<div className="h-px w-full bg-border" />

				{singleTeacherReplacementLoading ? (
					<div className="flex h-full min-h-80 items-center justify-center">
						<Loader />
					</div>
				) : (
					<form onSubmit={form.handleSubmit(onSubmit)}>
						<div className="space-y-5 py-2">
							{/* Date range field */}
							<FormField
								control={control}
								name="date"
								render={({ field }) => {
									return (
										<FormItem className="w-full space-y-1.5">
											<FormLabel isRequired htmlFor="date" className="text-sm font-medium">
												{t('Boshlanish va tugash sanasi')}
											</FormLabel>
											<FormControl>
												<FlexibleDateRangePicker
													range={{
														from: field.value?.from!,
														to: field.value?.to!,
													}}
													onChange={(values) => {
														if (fromDatePassed) {
															field.onChange({
																from: new Date(singleTeacherReplacement?.from_date!),
																to: values?.to,
															});
														} else {
															field.onChange({
																from: values?.from,
																to: values?.to,
															});
														}
													}}
													align="start"
													popoverPlacement="bottom"
													calendarDisabled={(days) =>
														days < new Date(singleTeacherReplacement?.from_date!)
													}
												/>
											</FormControl>
											{fromDatePassed && (
												<p className="text-[11px] text-amber-600 dark:text-amber-400">
													{t("Boshlanish sanasi o'tgani uchun o'zgartirib bo'lmaydi")}
												</p>
											)}
										</FormItem>
									);
								}}
							/>

							{/* Substitute teacher select */}
							<FormField
								control={control}
								name="substitute_teacher_id"
								render={({ field }) => {
									return (
										<FormItem className="w-full space-y-1.5">
											<FormLabel
												htmlFor="substitute-teacher"
												isRequired
												className="text-sm font-medium"
											>
												{t("Yangi o'qituvchi")}
											</FormLabel>
											<FormControl>
												<ReactSelect
													{...field}
													inputId="substitute-teacher"
													isLoading={isLoading}
													options={substituteTeacherOptions}
													isClearable
													createURL="/staff/create"
													refetchAfterRedirect={refetch}
													isOptionDisabled={(option: unknown) => {
														const castedOption = option as OptionType;
														return castedOption.isDisabled as boolean;
													}}
													placeholder={t("O'qituvchini tanlang")}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>

							{/* Description */}
							<FormField
								control={control}
								name="description"
								render={({ field }) => {
									return (
										<FormItem className="w-full space-y-1.5">
											<FormLabel className="text-sm font-medium">{t('Izoh')}</FormLabel>
											<FormControl>
												<Textarea
													{...field}
													placeholder={t('Izoh matnini kiriting')}
													className="min-h-[80px] resize-none"
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>
						</div>

						<div className="my-4 h-px w-full bg-border" />

						<DialogFooter>
							<DialogClose asChild>
								<Button
									type="reset"
									disabled={updateMutation.isPending}
									variant="outline"
								>
									{t('Bekor qilish')}
								</Button>
							</DialogClose>
							<Button
								type="submit"
								disabled={!form.formState.isDirty || !form.formState.isValid}
								loading={updateMutation.isPending}
							>
								{t('Saqlash')}
							</Button>
						</DialogFooter>
					</form>
				)}
			</DialogContent>
		</Dialog>
	);
}
