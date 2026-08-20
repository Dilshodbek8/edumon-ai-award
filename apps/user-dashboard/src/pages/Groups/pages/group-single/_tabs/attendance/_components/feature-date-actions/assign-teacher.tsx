import {
	type CreateTeacherReplacementDto,
	handleApiError,
	useOrgStaffControllerGetOrgStaff,
	useTeacherReplacementControllerCreate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FlexibleDateRangePicker,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Textarea,
} from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { parse } from 'date-fns';
import { parseAsString, useQueryState } from 'nuqs';
import { type FC, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import useGroupInfo from '../../../../_shared/store/use-group-info';
import useAttendanceActionsStore from '../../store/useAttendanceDateActions';
import {
	type attendanceAssignTeacherSchemaType,
	attendanceDateActionsSchemaAssignTeacher,
} from './date-actions.schema';

export const AssignTeacher: FC = () => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { closeAction } = useAttendanceActionsStore();
	const params = useParams<{ id: string }>();
	const createMutation = useTeacherReplacementControllerCreate();
	const [assignTeacherDate] = useQueryState('assignTeacherDate', parseAsString);

	const defaultFromDate = assignTeacherDate
		? parse(assignTeacherDate, 'dd.MM.yyyy HH:mm', new Date())
		: new Date();

	const staffQueryParams = {
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		branch_id: userData?.active_branch_id as string,
		org_id: userData?.active_org_id as string,
	};

	//  Get all staff data
	const {
		data,
		isLoading,
		refetch: refetchStaff,
	} = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(staffQueryParams, {
		query: {
			enabled: !!userData?.active_branch_id,
			queryKey: ['org-staff', staffQueryParams],
		},
	});

	const { groupInfo } = useGroupInfo();

	const form = useForm<attendanceAssignTeacherSchemaType>({
		resolver: zodResolver(attendanceDateActionsSchemaAssignTeacher(t)),
		mode: 'onChange',
		defaultValues: {
			original_teacher_id: groupInfo?.teacher_id,
			substitute_teacher_id: undefined,
			description: '',
			date: {
				from: defaultFromDate,
				to: defaultFromDate,
			},
		},
	});

	const teacherOptions = useMemo(() => {
		if (!data || data?.length === 0) return [];
		return data?.map((item) => ({
			label: `${item?.first_name} ${item?.last_name}`,
			value: item?.id,
		}));
	}, [data]);

	const {
		control,
		handleSubmit,
		reset,
		formState: { isDirty, isValid },
	} = form;

	const fields = useWatch<attendanceAssignTeacherSchemaType>({ control });

	const substituteTeacherOptions = useMemo(() => {
		if (!data || data?.length === 0) return [];
		return data?.map((item) => ({
			label: `${item?.first_name} ${item?.last_name}`,
			value: item.id,
		}));
	}, [data, fields.original_teacher_id]);

	function onSubmit(values: attendanceAssignTeacherSchemaType) {
		const payload: CreateTeacherReplacementDto = {
			created_by: userData?.worker_id!,
			from_date: values.date?.from?.toISOString() as string,
			group_id: params?.id!,
			original_teacher_id: groupInfo?.teacher_id as string,
			substitute_teacher_id: values.substitute_teacher_id!,
			to_date: values?.date?.to?.toISOString() as string,
			description: values.description!,
			is_salary_transferred: false,
		};

		createMutation.mutate(
			{ data: payload },
			{
				onSuccess: () => {
					closeAction();
					reset();
					queryClient.invalidateQueries({ queryKey: ['attendance-info'] });
					toast.success(t('Muvaffaqiyatli almashtirildi'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	return (
		<Form {...form}>
			<form
				onSubmit={handleSubmit(onSubmit)}
				className="h-full justify-around overflow-y-auto"
			>
				<div className="flex h-full flex-col items-center gap-4 px-4 pb-3">
					<FormField
						control={control}
						name="original_teacher_id"
						render={({ field }) => {
							return (
								<FormItem className="w-full space-y-1">
									<FormLabel isRequired>{t("O'qituvchi")}</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											isDisabled
											isLoading={isLoading}
											value={groupInfo?.teacher_id}
											refetchAfterRedirect={refetchStaff}
											options={teacherOptions}
											isClearable
											createURL="/staff/create"
											placeholder={t("O'qituvchini tanlang")}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>

					<FormField
						control={control}
						name="substitute_teacher_id"
						render={({ field }) => {
							return (
								<FormItem className="w-full space-y-1">
									<FormLabel htmlFor="substitute_teacher-attendance" isRequired>
										{t("Yangi O'qituvchi")}
									</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											inputId="substitute_teacher-attendance"
											isLoading={isLoading}
											createURL="/staff/create"
											options={substituteTeacherOptions}
											isOptionDisabled={(option) =>
												option.value === fields.original_teacher_id
											}
											placeholder={t("Yangi o'qituvchini tanlang")}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>

					<FormField
						control={control}
						name="date"
						render={({ field }) => (
							<FormItem className="w-full space-y-1">
								<FormLabel htmlFor="date" isRequired>
									{t('Boshlanish va tugash sanasi')}
								</FormLabel>
								<FormControl>
									<FlexibleDateRangePicker
										range={{ from: field.value?.from!, to: field.value?.to! }}
										onChange={(values) => {
											field.onChange({
												from: values.from,
												to: values.to,
											});
										}}
										calendarDisabled={(day: Date) =>
											day < new Date(new Date().setHours(0, 0, 0, 0))
										}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={control}
						name="description"
						render={({ field }) => {
							return (
								<FormItem className="w-full space-y-1">
									<FormLabel>{t('Izoh')}</FormLabel>
									<FormControl>
										<Textarea {...field} placeholder={t('Izoh matnini kiriting')} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
				</div>
				<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
					<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
						<CredenzaClose asChild>
							<Button
								variant="outline"
								disabled={createMutation.isPending}
								full={true}
								type="reset"
							>
								{t('Bekor qilish')}
							</Button>
						</CredenzaClose>

						<Button
							className="w-full"
							disabled={!isDirty || !isValid}
							loading={createMutation.isPending}
							type="submit"
						>
							{t('Saqlash')}
						</Button>
					</div>
				</CredenzaFooter>
			</form>
		</Form>
	);
};
