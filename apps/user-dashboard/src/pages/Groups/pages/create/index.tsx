import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	GroupStatus,
	GroupType,
	PermissionType,
	TagType,
	WorkerEntitySalaryCalculationType,
	useGroupControllerFindOne,
	useGroupPaymentTypesControllerFindAll,
	useOrgStaffControllerGetOrgStaff,
	useRoomControllerFindAll,
	useSyllabusControllerGetSyllabus,
	useTagsControllerGetTags,
} from '@esm-front/shared';
import {
	Button,
	DatePicker,
	DynamicBreadcrumbs,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	FullScreenLoader,
	HintCoverInfo,
	ReactSelect,
	Switch,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type {
	GroupPaymentType,
	ISyllabusType,
	RoomType,
	StaffType,
	TTags,
} from '@esm-front/shared/types';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { parseAsString, useQueryState } from 'nuqs';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../../../store/useUserDataStore';
import type { SalaryTypeEnum } from '../../enums/salary-enum';
import { useGroupSubmitHandler } from '../../hooks/useGroupSubmitHandler';
import { groupFormSchema, type GroupFormSchemaType } from '../../schema';
import { CourseSelectField } from './fields/group-course-select-field';
import { GroupStatusSelect } from './fields/group-status/group-status-select';
import { RenderGroupClassDays } from './group-class-days';
import GroupFormSection from './group-form-section';
import { GroupSalarySetup } from './group-salary-setup';

export default function GroupForm() {
	const { t } = useTranslation();

	const form = useForm<GroupFormSchemaType>({
		resolver: zodResolver(groupFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name: '',
			syllabus_id: undefined,
			room_id: undefined,
			assistants_ids: undefined,
			teacher_id: undefined,
			course_id: undefined,
			tags: [],
			status: GroupStatus.PENDING,
			is_custom_salary: false,
			payment_type_id: undefined,
			days: [],
			salary_percentage: undefined,
			salary_for_each_student_monthly: undefined,
			class_days: [],
			course_cost: undefined,
			number_of_lessons_in_group: undefined,
			payment_method_type: undefined,
		},
	});

	const { control, handleSubmit, setValue, reset } = form;

	const fields = useWatch<GroupFormSchemaType>({ control });
	const { userData } = useUserStore();
	const { data: payments, isLoading: paymentsLoading } =
		useGroupPaymentTypesControllerFindAll<Array<GroupPaymentType>>();
	const [id] = useQueryState('id', parseAsString);
	const navigate = useNavigate();
	const { data: group, isLoading: groupLoading } = useGroupControllerFindOne(
		id!,
		undefined,
		{
			query: {
				enabled: !!id,
			},
		},
	);

	// Syllabus and mentors data
	const {
		data: syllabus,
		isLoading: syllabusLoading,
		refetch: refetchSyllabus,
	} = useSyllabusControllerGetSyllabus<APIResponse<ISyllabusType>>(
		{
			course_id: fields.course_id!,
			can_be_shared: true,
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
		},
		{
			query: {
				enabled: !!fields.course_id,
				queryKey: ['syllabus', { course_id: fields.course_id }],
			},
		},
	);

	const {
		data: mentors,
		isLoading: mentorsLoading,
		refetch: refetchMentors,
	} = useOrgStaffControllerGetOrgStaff<APIResponse<StaffType>>(
		{
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
			branch_id: userData?.active_branch_id as string,
			permission_type: PermissionType?.TEACHING,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: ['mentors', { branch_id: userData?.active_branch_id }],
			},
		},
	);

	// Room data
	const {
		data: rooms,
		isLoading: roomsLoading,
		refetch: refetchRooms,
	} = useRoomControllerFindAll<Array<RoomType>>(
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: ['rooms', { branch_id: userData?.active_branch_id }],
			},
		},
	);

	// Form Handler
	const { onSubmit, isPending } = useGroupSubmitHandler();

	useEffect(() => {
		const updatedAssistants = fields.assistants_ids?.filter(
			(id) => id !== fields.teacher_id,
		);
		if (updatedAssistants?.length !== fields.assistants_ids?.length) {
			form.setValue('assistants_ids', updatedAssistants);
		}
	}, [fields.teacher_id, fields.assistants_ids, form]);

	// Default the course start date to today when the group is activated
	useEffect(() => {
		if (fields.status === GroupOfStudentEnum.ACTIVE && !fields.started_at) {
			setValue('started_at', new Date());
		}
	}, [fields.status, fields.started_at, setValue]);

	const filteredPaymentMethodType = useMemo(() => {
		return payments?.find((payment) => payment.id === group?.payment_type_id)
			?.type;
	}, [group?.payment_type_id, payments]);

	// Reset form in update action
	useEffect(() => {
		if (group) {
			reset({
				class_days: group.class_days?.map((d) => ({
					day: d.day,
					start_time: d.start_time,
					end_time: d.end_time,
				})),
				completed_at: group.completed_at ? new Date(group.completed_at) : undefined,
				course_cost: group.course_cost,
				course_id: group.course_id,
				name: group.name,
				room_id: group.room_id,
				assistants_ids: group?.assistants_ids,
				syllabus_id: group.syllabus_id,
				started_at: group.started_at ? new Date(group.started_at) : undefined,
				teacher_id: group.teacher_id,
				payment_type_id: group.payment_type_id,
				days: group.class_days?.map((d) => d.day) ?? [],
				status: group.status as GroupStatus,
				is_custom_salary: group.is_custom_salary,
				number_of_lessons_in_group: group.number_of_lessons_in_group,
				payment_method_type: filteredPaymentMethodType,
				fixed_salary: group.fixed_salary || undefined,
				salary_percentage: group.salary_percentage || undefined,
				salary_for_each_student_monthly:
					group.salary_for_each_student_monthly || undefined,
				hourly_rate: group.hourly_rate || undefined,
				hourly_calculation_method:
					group.custom_hourly_calculation_method || undefined,
				salary_type: (group.custom_salary_calculation_type ||
					null) as SalaryTypeEnum | null,
				tags: group.tags?.map((tag) => tag.id),
				group_type: group.group_type,
			});
		}
	}, [group, id]);

	// Options
	const roomsOptions = useCreateSelectOptions(rooms, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const paymentsOptions = useCreateSelectOptions(payments, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const mentorsOptions = useMemo(() => {
		if (!Array.isArray(mentors) || !mentors) return [];
		return mentors?.map((el) => {
			return {
				value: el.id,
				label: `${el.first_name} ${el.last_name}`,
			};
		});
	}, [mentors]);

	const assistantsOptions = useMemo(() => {
		if (!Array.isArray(mentors) || !mentors) return [];
		return mentors
			.filter((el) => el.id !== fields.teacher_id)
			.map((el) => ({
				value: el.id,
				label: `${el.first_name} ${el.last_name}`,
			}));
	}, [mentors, fields.teacher_id]);

	const syllabusOptions = useCreateSelectOptions(syllabus?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const filteredPaymentMethods = payments?.find((payment) => {
		return payment?.id === fields.payment_type_id;
	});

	const {
		data: tags,
		isLoading,
		refetch: refetchTags,
	} = useTagsControllerGetTags<Array<TTags>>(
		{
			branch_id: userData?.active_branch_id as string,
			type: TagType.GROUP,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: [
					'tags',
					{
						branch_id: userData?.active_branch_id as string,
						type: TagType.GROUP,
					},
				],
			},
		},
	);

	function onCustomSalaryCheckedChange(checked: boolean) {
		if (!checked) {
			setValue('fixed_salary', null);
			setValue('salary_percentage', null);
			setValue('salary_for_each_student_monthly', null);
			setValue('salary_type', null);
		}
	}

	// HOURLY_RATE teachers always inherit their worker config — group cannot
	// override. Backend rejects is_custom_salary=true for these teachers.
	const teacherSalaryType = useMemo(() => {
		if (!Array.isArray(mentors) || !fields.teacher_id) return undefined;
		return mentors.find((m) => m.id === fields.teacher_id)
			?.salary_calculation_type;
	}, [mentors, fields.teacher_id]);

	const isCustomSalaryLocked =
		teacherSalaryType === WorkerEntitySalaryCalculationType.HOURLY_RATE;

	useEffect(() => {
		if (isCustomSalaryLocked && fields.is_custom_salary) {
			onCustomSalaryCheckedChange(false);
			setValue('is_custom_salary', false);
		}
		// onCustomSalaryCheckedChange is stable enough — guarded by setValue ref
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isCustomSalaryLocked]);

	function handlePaymentTypeChange(value: number) {
		const selectedPayment = payments?.find((p) => p.id === value);
		form.setValue('payment_method_type', selectedPayment?.type);
		form.setValue('number_of_lessons_in_group', undefined);
		form.clearErrors('number_of_lessons_in_group');
	}

	const alltagOptions = useCreateSelectOptions(tags, {
		labelKey: 'tagName',
		valueKey: 'id',
	});

	return (
		<Form {...form}>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Guruhlar'),
							link: '/groups',
						},
						{
							title: t("Guruh qo'shish"),
							link: window.location.pathname,
						},
					]}
				/>
			</div>

			{groupLoading ? (
				<FullScreenLoader />
			) : (
				<form onSubmit={handleSubmit(onSubmit)}>
					<div className="space-y-5 px-4">
						{/* Group name field */}
						<GroupFormSection>
							<FormInput
								control={form.control}
								name="name"
								placeholder={t('Guruh nomini kiriting')}
								label={t('Guruh nomi')}
								isRequired={true}
								className="max-w-full"
							/>
							<FormField
								control={form.control}
								name="group_type"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel htmlFor="group_type" isRequired>
											{t('Guruh turi')}
										</FormLabel>
										<FormControl>
											<ReactSelect
												inputId="group_type"
												value={field.value!}
												onChange={field.onChange}
												options={[
													{
														value: GroupType.ONLINE,
														label: t('Online'),
													},
													{
														value: GroupType.OFFLINE,
														label: t('Offline'),
													},
												]}
												isLoading={syllabusLoading}
												placeholder={t('Guruh turi')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</GroupFormSection>

						<div className="p-4 rounded-lg border space-y-5 bg-background">
							<GroupFormSection>
								<CourseSelectField />
								<FormNumberInput
									control={form.control}
									name="course_cost"
									thousandSeparator=" "
									label={t('Kurs narxi')}
									placeholder={t('Kurs narxini kiriting')}
									isRequired={true}
								/>
								<FormField
									control={form.control}
									name="syllabus_id"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel htmlFor="syllabus-identifier" isRequired>
												{t("O'quv rejasi")}
											</FormLabel>
											<FormControl>
												<ReactSelect
													inputId="syllabus-identifier"
													value={field.value!}
													onChange={field.onChange}
													options={syllabusOptions}
													isLoading={syllabusLoading}
													placeholder={t("O'quv rejani tanlang")}
													isDisabled={!fields?.course_id}
													isClearable={true}
													isSearchable={true}
													refetchAfterRedirect={refetchSyllabus}
													createURL={`/learning-hub/courses/${fields?.course_id}`}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</GroupFormSection>
						</div>

						<div className="p-4 rounded-lg border space-y-5 bg-background">
							<GroupFormSection>
								<FormField
									control={form.control}
									name="teacher_id"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel isRequired htmlFor="teacher-identifier">
												{t("O'qituvchi")}
											</FormLabel>
											<FormControl>
												<ReactSelect
													value={field.value!}
													onChange={field.onChange}
													options={mentorsOptions}
													createURL="/staff"
													inputId="teacher-identifier"
													refetchAfterRedirect={refetchMentors}
													isLoading={mentorsLoading}
													placeholder={t("O'qituvchini belgilang")}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="assistants_ids"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel htmlFor="support-teachers">
												{t("Yordami o'qituvchilar")}
											</FormLabel>
											<FormControl>
												<ReactSelect
													value={field.value!}
													onChange={field.onChange}
													isMulti
													inputId="support-teachers"
													options={assistantsOptions}
													isLoading={mentorsLoading}
													placeholder={t("Yordami o'qituvchilarni belgilang")}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</GroupFormSection>
						</div>

						<div className="p-4 rounded-lg border space-y-5 bg-background">
							<FormField
								control={form.control}
								name="tags"
								render={({ field }) => {
									return (
										<FormItem>
											<FormLabel htmlFor="tags">{t('Taglar')}</FormLabel>
											<FormControl>
												<ReactSelect
													value={field.value!}
													onChange={field.onChange}
													options={alltagOptions}
													isMulti={true}
													isLoading={isLoading}
													inputId="tags"
													refetchAfterRedirect={refetchTags}
													isClearable={true}
													createURL="/settings?current=tags"
													placeholder={t('Taglarni tanlang')}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>

							<GroupStatusSelect currentStatus={group?.status as GroupOfStudentEnum} />

							{fields.status !== GroupOfStudentEnum.PENDING && (
								<GroupFormSection>
									<FormField
										control={form.control}
										name="started_at"
										render={({ field }) => (
											<FormItem className="w-full lg:max-w-xs max-w-full">
												<FormLabel htmlFor="started_at" isRequired>
													{t('Kurs boshlanish sanasi')}
												</FormLabel>
												<FormControl>
													<DatePicker
														inputId="started_at"
														selected={field.value}
														disabled={fields.status === GroupOfStudentEnum.PENDING}
														onSelect={(date) => field.onChange(date)}
														calendarDisabled={cannotSetBeforeToday}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={form.control}
										name="completed_at"
										render={({ field }) => (
											<FormItem className="w-full lg:max-w-xs max-w-full">
												<FormLabel htmlFor="completed_at" isRequired>
													{t('Kurs tugash sanasi')}
												</FormLabel>
												<FormControl>
													<DatePicker
														selected={field.value}
														onSelect={(date) => field.onChange(date)}
														disabled={fields.status === GroupOfStudentEnum.PENDING}
														calendarDisabled={cannotSetBeforeToday}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</GroupFormSection>
							)}
						</div>

						<div className="p-4 rounded-lg border space-y-5 bg-background">
							<RenderGroupClassDays />
						</div>

						<div className="p-4 rounded-lg border space-y-5 bg-background">
							<FormField
								name="is_custom_salary"
								control={form.control}
								render={({ field }) => {
									return (
										<FormItem className="flex w-full items-center justify-between">
											<FormLabel htmlFor="is_custom_salary" className="leading-relaxed">
												{t(
													"O'qituvchiga ushbu guruh uchun moslashuvchan maosh to'lanadimi",
												)}
											</FormLabel>
											<FormControl>
												<Switch
													checked={field.value}
													id="is_custom_salary"
													disabled={isCustomSalaryLocked}
													onCheckedChange={(checked) => {
														onCustomSalaryCheckedChange(checked);
														field.onChange(checked);
													}}
												/>
											</FormControl>
										</FormItem>
									);
								}}
							/>

							{isCustomSalaryLocked && (
								<p className="text-sm text-muted-foreground leading-relaxed">
									{t(
										"Maxsus maosh sozlanmaydi: ustozning maoshi soatlik tarif bo'yicha hisoblanadi. Ustoz va yordamchilar har biri o'z xodim sozlamasi bo'yicha maosh oladi.",
									)}
								</p>
							)}

							{fields.is_custom_salary && !isCustomSalaryLocked && (
								<GroupSalarySetup />
							)}
						</div>

						<div className="p-4 rounded-lg border bg-background space-y-5">
							<GroupFormSection>
								<FormField
									control={form.control}
									name="room_id"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel htmlFor="rooms" isRequired>
												{t('Xona')}
											</FormLabel>
											<FormControl>
												<ReactSelect
													value={field.value!}
													onChange={field.onChange}
													menuPlacement="top"
													inputId="rooms"
													createURL="/settings?current=rooms"
													isLoading={roomsLoading}
													refetchAfterRedirect={refetchRooms}
													placeholder={t('Xonani tanlang')}
													options={roomsOptions}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="payment_type_id"
									render={({ field }) => (
										<FormItem className="w-full">
											<div className="flex items-center gap-x-1">
												<FormLabel isRequired htmlFor="payment-type">
													{t("To'lov turi")}
												</FormLabel>
												<HintCoverInfo>
													<div>
														<p className="font-semibold inline-block mr-1">
															{t('Darslar sonidan kelib chiqib -')}
														</p>
														<span>
															{t(
																"Talaba to'lovni o'qitilgan darslar soniga qarab amalga oshiradi. Har bir darsdan so'ng talabadan bitta dars narxi yechiladi. Agar talabani balansida mablag' qolmasa yoki minusga tushsa, uning holati",
															)}
															<b>{t('Qarzdor')}</b> {t('sifatida belgilanadi.')}
														</span>
													</div>
													<div>
														<p className="font-semibold inline-block mr-1">
															{t("Kalendar oy bo'yicha -")}
														</p>
														<span>
															{t(
																"Talaba guruhda faollashgan kundan boshlab bir oylik kurs narxi birdaniga balansidan yechiladi. Keyingi oylarda ham shu sanaga teng kunda yangi oylik to'lov olinadi. Agar talabani balansida yetarli mablag' bo'lmasa, holati",
															)}
															<b>{t('Qarzdor')}</b> {t('sifatida belgilanadi.')}
														</span>
													</div>
												</HintCoverInfo>
											</div>

											<FormControl>
												<ReactSelect
													menuPlacement="top"
													value={field.value}
													onChange={(value) => {
														field.onChange(value);
														handlePaymentTypeChange(value as number);
													}}
													isDisabled={
														Boolean(id) && fields?.status === GroupOfStudentEnum.ACTIVE
													}
													inputId="payment-type"
													placeholder={t("To'lov turini tanlang")}
													options={paymentsOptions}
													isLoading={paymentsLoading}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								{filteredPaymentMethods?.type === 'HOURLY_PRICE' && (
									<FormNumberInput
										control={control}
										name="number_of_lessons_in_group"
										label={t('Darslar soni')}
										isRequired
										disabled={Boolean(id) && fields?.status === GroupOfStudentEnum.ACTIVE}
										className="w-full"
										placeholder={t('Darslar sonini kiriting')}
									/>
								)}
							</GroupFormSection>
						</div>
					</div>

					<div className="sticky bottom-0 left-0 w-full bg-background border-t mt-6 shadow-md">
						<div className="flex w-full justify-center gap-4 p-4 align-middle">
							<div className="w-full">
								<Button
									variant="outline"
									type="button"
									disabled={isPending}
									onClick={() => navigate('/groups')}
									className="w-full rounded-lg shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</div>
							<Button className="w-full rounded-lg" type="submit" loading={isPending}>
								{t('Saqlash')}
							</Button>
						</div>
					</div>
				</form>
			)}
		</Form>
	);
}
