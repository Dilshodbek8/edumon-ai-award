import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	TagType,
	useCourseControllerGetResource,
	useOrgStaffControllerGetOrgStaff,
	useTagsControllerGetTags,
} from '@esm-front/shared';
import {
	DatePicker,
	type FilterChip,
	FilterPanel,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { GroupOfStudentEnum, PermissionType } from '@esm-front/shared/enum';
import type { StaffType, TCourse, TTags } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAsString, useQueryState } from 'nuqs';
import { useCallback, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import useUserStore from '../../../../store/useUserDataStore';
import {
	DEFAULT_GROUP_STATUSES,
	generateGroupConstants,
	isDefaultGroupStatus,
} from '../../constants';

interface Props {
	readonly filterOpen: boolean;
}

const formGroupFilterSchema = z.object({
	with_statuses: z.array(z.string()),
	teacher_id: z.string().optional(),
	started_at: z.string().optional(),
	completed_at: z.string().optional(),
	tags: z.array(z.string()).optional(),
	odd_or_even: z.string().optional(),
	course_id: z.string().optional(),
});

export function GroupFilter({ filterOpen }: Props) {
	const [groupStatusArr, setGroupStatusArr] = useQueryState(
		'group_status_arr',
		parseAsString,
	);
	const [tagsParam, setTagsParam] = useQueryState('tags', parseAsString);
	const [oddOrEven, setOddOrEven] = useQueryState('odd_or_even', parseAsString);
	const [teacherId, setTeacherId] = useQueryState('teacher_id', parseAsString);
	const [courseId, setCourseId] = useQueryState('course_id', parseAsString);
	const [startedAt, setStartedAt] = useQueryState('started_at', parseAsString);
	const [completedAt, setCompletedAt] = useQueryState(
		'completed_at',
		parseAsString,
	);

	const { userData } = useUserStore();

	const isCurrentUserTeacher =
		userData?.user_permissions?.includes('DO_TEACHING') ?? false;

	const staffQueryParams = {
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		branch_id: userData?.active_branch_id as string,
		org_id: userData?.active_org_id,
		permission_type: PermissionType.TEACHING,
	};

	const {
		data: staff,
		isLoading: staffLoading,
		refetch: refetchStaff,
	} = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(staffQueryParams, {
		query: {
			enabled: !!filterOpen,
			queryKey: ['org-staff', staffQueryParams],
		},
	});

	const staffOptions = useMemo(() => {
		if (!Array.isArray(staff) || !staff) {
			return [];
		}
		return staff?.map((el) => {
			return {
				value: el.id,
				label: `${el.first_name} ${el.last_name}`,
			};
		});
	}, [staff]);

	const { t } = useTranslation();

	const { statusOptions } = generateGroupConstants(t);

	// Default form values
	const form = useForm<z.infer<typeof formGroupFilterSchema>>({
		resolver: zodResolver(formGroupFilterSchema),
		defaultValues: {
			with_statuses: [GroupOfStudentEnum.ACTIVE, GroupOfStudentEnum.PENDING],
		},
	});

	const hasFilterQueryParams = [
		groupStatusArr,
		teacherId,
		startedAt,
		completedAt,
		tagsParam,
		oddOrEven,
		courseId,
	];

	// Reset group status array when query params change
	useEffect(() => {
		form.setValue('with_statuses', JSON.parse(groupStatusArr || '[]'));
		form.setValue('started_at', startedAt as string | undefined);
		form.setValue('completed_at', completedAt as string | undefined);
		form.setValue('teacher_id', teacherId as string | undefined);
		if (!groupStatusArr) {
			form.setValue('with_statuses', [
				GroupOfStudentEnum.ACTIVE,
				GroupOfStudentEnum.PENDING,
			]);
		}
		if (tagsParam) {
			try {
				const parsedTags = JSON.parse(tagsParam);
				form.setValue('tags', parsedTags);
			} catch (e) {
				form.setValue('tags', []);
			}
		}
		form.setValue('odd_or_even', oddOrEven as string | undefined);
		form.setValue('course_id', courseId as string | undefined);
	}, hasFilterQueryParams);

	const { data: tags, isLoading } = useTagsControllerGetTags<Array<TTags>>(
		{
			branch_id: userData?.active_branch_id as string,
			type: TagType.GROUP,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const alltagOptions = useCreateSelectOptions(tags, {
		labelKey: 'tagName',
		valueKey: 'id',
	});

	const { data: courses, isLoading: coursesLoading } =
		useCourseControllerGetResource<APIResponse<TCourse>>(
			{
				page: PAGE_START,
				take: TAKE_DATA_LIMIT,
				branch_id: userData?.active_branch_id as string,
			},
			{ query: { enabled: !!userData?.active_branch_id } },
		);

	const courseOptions = useCreateSelectOptions(courses?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// Active filter chips — one pill per active URL param, click × to clear it.
	// Default status selection ([ACTIVE, PENDING]) is intentionally excluded.
	const activeChips = useMemo<FilterChip[]>(() => {
		const chips: FilterChip[] = [];
		if (oddOrEven) {
			chips.push({
				key: 'odd_or_even',
				label: t('Toq/Juft'),
				onRemove: () => {
					setOddOrEven(null);
					form.setValue('odd_or_even', undefined);
				},
			});
		}
		if (!isDefaultGroupStatus(groupStatusArr)) {
			chips.push({
				key: 'group_status_arr',
				label: t("Guruh holati bo'yicha"),
				onRemove: () => {
					setGroupStatusArr(null);
					form.setValue('with_statuses', [...DEFAULT_GROUP_STATUSES]);
				},
			});
		}
		if (tagsParam) {
			chips.push({
				key: 'tags',
				label: t('Taglar'),
				onRemove: () => {
					setTagsParam(null);
					form.setValue('tags', []);
				},
			});
		}
		if (teacherId && !isCurrentUserTeacher) {
			chips.push({
				key: 'teacher_id',
				label: t("O'qituvchi"),
				onRemove: () => {
					setTeacherId(null);
					form.setValue('teacher_id', undefined);
				},
			});
		}
		if (courseId) {
			chips.push({
				key: 'course_id',
				label: t('Kurs'),
				onRemove: () => {
					setCourseId(null);
					form.setValue('course_id', undefined);
				},
			});
		}
		if (startedAt) {
			chips.push({
				key: 'started_at',
				label: t('Kurs boshlanish sanasi'),
				onRemove: () => {
					setStartedAt(null);
					form.setValue('started_at', undefined);
				},
			});
		}
		if (completedAt) {
			chips.push({
				key: 'completed_at',
				label: t('Kurs tugash sanasi'),
				onRemove: () => {
					setCompletedAt(null);
					form.setValue('completed_at', undefined);
				},
			});
		}
		return chips;
	}, [
		oddOrEven,
		groupStatusArr,
		tagsParam,
		teacherId,
		courseId,
		startedAt,
		completedAt,
		isCurrentUserTeacher,
		t,
		setOddOrEven,
		setGroupStatusArr,
		setTagsParam,
		setTeacherId,
		setCourseId,
		setStartedAt,
		setCompletedAt,
		form,
	]);

	const clearAll = useCallback(() => {
		setOddOrEven(null);
		setGroupStatusArr(null);
		setTagsParam(null);
		setTeacherId(null);
		setCourseId(null);
		setStartedAt(null);
		setCompletedAt(null);
		form.reset({
			with_statuses: [...DEFAULT_GROUP_STATUSES],
			teacher_id: undefined,
			started_at: undefined,
			completed_at: undefined,
			tags: [],
			odd_or_even: undefined,
			course_id: undefined,
		});
	}, [
		setOddOrEven,
		setGroupStatusArr,
		setTagsParam,
		setTeacherId,
		setCourseId,
		setStartedAt,
		setCompletedAt,
		form,
	]);

	return (
		<Form {...form}>
			<FilterPanel activeChips={activeChips} onClearAll={clearAll}>
				<form className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
					<FormField
						control={form.control}
						name="odd_or_even"
						render={({ field }) => (
							<FormItem className="flex-1 w-full">
								<FormLabel htmlFor="odd-or-even">{t('Toq/Juft')}</FormLabel>
								<FormControl>
									<ReactSelect
										value={field.value}
										isClearable
										isSearchable={false}
										onChange={(value) => {
											field.onChange(value);
											if (value) {
												setOddOrEven(value as string);
											} else {
												setOddOrEven(null);
											}
										}}
										inputId="odd-or-even"
										options={[
											{ label: t('Toq'), value: 'ODD' },
											{ label: t('Juft'), value: 'EVEN' },
										]}
										placeholder={t('Tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="with_statuses"
						render={({ field }) => {
							return (
								<FormItem className="flex-1 w-full">
									<FormLabel htmlFor="group-status">
										{t("Guruh holati bo'yicha")}
									</FormLabel>
									<FormControl>
										<ReactSelect
											isMulti
											isClearable={false}
											isSearchable
											inputId="group-status"
											value={field.value}
											onChange={(value) => {
												if (typeof value === 'string') {
													if (!value?.length) {
														setGroupStatusArr(null);
														return;
													}
												}
												setGroupStatusArr(JSON.stringify(value));
												field.onChange(value);
											}}
											options={statusOptions}
											placeholder={t('Guruh holatini tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={form.control}
						name="tags"
						render={({ field }) => {
							return (
								<FormItem className="w-full">
									<FormLabel htmlFor="tags">{t('Taglarni tanlang')}</FormLabel>
									<FormControl>
										<ReactSelect
											inputId="tags"
											{...field}
											options={alltagOptions}
											isMulti={true}
											isLoading={isLoading}
											isClearable={true}
											createURL="/settings?current=tags"
											placeholder={t('Taglarni tanlang')}
											onChange={(value) => {
												field.onChange(value);
												if (Array.isArray(value) && value.length > 0) {
													const selectedTagIds = value.map((v: any) => v);
													setTagsParam(JSON.stringify(selectedTagIds));
												} else {
													setTagsParam(null);
												}
											}}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<div
						className={`grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-2 lg:col-span-3 ${
							!isCurrentUserTeacher ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
						}`}
					>
						{!isCurrentUserTeacher && (
							<FormField
								control={form.control}
								name="teacher_id"
								render={({ field }) => {
									return (
										<FormItem className="w-full">
											<FormLabel htmlFor="teacher-identifier">
												{t("O'qituvchi bo'yicha")}
											</FormLabel>
											<FormControl>
												<ReactSelect
													isClearable={true}
													inputId="teacher-identifier"
													isSearchable
													createURL="/staff/create"
													value={field.value}
													onChange={(value) => {
														setTeacherId(value as string);
														field.onChange(value);
														if (!value) setTeacherId(null);
													}}
													refetchAfterRedirect={refetchStaff}
													isLoading={staffLoading}
													options={staffOptions}
													placeholder={t("O'qituvchini tanlang")}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									);
								}}
							/>
						)}
						<FormField
							control={form.control}
							name="course_id"
							render={({ field }) => (
								<FormItem className="flex-1 w-full">
									<FormLabel htmlFor="course-identifier" isRequired>
										{t('Kurs')}
									</FormLabel>
									<FormControl>
										<ReactSelect
											isLoading={coursesLoading}
											createURL="/learning-hub?current=courses"
											value={field.value}
											inputId="course-identifier"
											onChange={(course) => {
												field.onChange(course);
												if (course) {
													setCourseId(course as string);
												} else {
													setCourseId(null);
												}
											}}
											isClearable={true}
											isSearchable={true}
											options={courseOptions}
											placeholder={t('Kursni tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="started_at"
							render={({ field }) => (
								<FormItem>
									<FormLabel htmlFor="started-at">
										{t('Kurs boshlanish sanasi')}
									</FormLabel>
									<FormControl>
										<DatePicker
											inputId="started-at"
											selected={field.value ? new Date(field.value) : undefined}
											onSelect={(date) => {
												field.onChange(date);
												if (date) {
													setStartedAt(String(date));
												}
											}}
											className="w-full"
											placeholderText={t('Sanani tanlang')}
											removeFromQuery={() => {
												setStartedAt(null);
											}}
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
								<FormItem>
									<FormLabel htmlFor="completed-at">{t('Kurs tugash sanasi')}</FormLabel>
									<FormControl>
										<DatePicker
											inputId="completed-at"
											selected={field.value ? new Date(field.value) : undefined}
											onSelect={(date) => {
												field.onChange(date);
												if (date) {
													setCompletedAt(String(date));
												}
											}}
											className="w-full"
											placeholderText={t('Sanani tanlang')}
											removeFromQuery={() => {
												setCompletedAt(null);
											}}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
				</form>
			</FilterPanel>
		</Form>
	);
}
