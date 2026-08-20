import {
	FormControl,
	FormDescription,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	Switch,
	TreeSelect,
	buildHierarchyNodes,
} from '@esm-front/shared-ui';
import {
	useCreateSelectOptions,
	useTestContext,
} from '@esm-front/shared/hooks';
import {
	useCourseControllerGetResource,
	useTestFolderControllerGetResource,
	type TestFolderResponseDto,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import type { TCourse } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useEffect, useMemo, useRef } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { Folder } from 'lucide-react';
import {
	type GeneralTestFormSchemaType,
	getDifficultyLevelOptions,
} from '@esm-front/shared/schema';

export function GeneralTestMetadata({
	isAppend = false,
}: {
	isAppend?: boolean;
} = {}) {
	const { t } = useTranslation();
	const { userData, creatorType } = useTestContext();
	const [courseIdParam] = useQueryState('course_id', parseAsString);
	const [testIdParam] = useQueryState('testId', parseAsString);
	const [subjectIdParam] = useQueryState('subject_id', parseAsString);
	const isCoursePreset = !!courseIdParam && !testIdParam;

	const {
		data: courses,
		isLoading,
		refetch: refetchCourses,
	} = useCourseControllerGetResource<APIResponse<TCourse>>(
		{
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: [
					'courses',
					{
						page: PAGE_START,
						take: TAKE_DATA_LIMIT,
						branch_id: userData?.active_branch_id as string,
					},
				],
			},
		},
	);

	const courseOptions = useCreateSelectOptions(courses?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const form = useFormContext<GeneralTestFormSchemaType>();
	const { control, watch } = form;

	const selectedCourseId = watch('course_id');
	const selectedCourse = useMemo(
		() => courses?.data?.find((c: TCourse) => c.id === selectedCourseId),
		[courses?.data, selectedCourseId],
	);

	const isAdmin = creatorType === 'ADMINISTRATION';

	const prevCourseIdRef = useRef<string | null | undefined>(undefined);
	const userChangedCourse = useRef(false);
	useEffect(() => {
		if (isAdmin) return;
		if (prevCourseIdRef.current === undefined) {
			// First render — just record the initial value
			prevCourseIdRef.current = selectedCourseId;
			return;
		}
		if (prevCourseIdRef.current !== selectedCourseId) {
			// Only clear folder if user manually changed the course (not from form.reset)
			if (userChangedCourse.current) {
				form.setValue('test_folder_id', undefined as unknown as string);
				userChangedCourse.current = false;
			}
			prevCourseIdRef.current = selectedCourseId;
		}
	}, [selectedCourseId, form, isAdmin]);

	const testFolderParams = useMemo(
		() => ({
			...(isAdmin
				? { creator_type: 'ADMINISTRATION' as const }
				: {
						org_id: userData?.active_org_id,
						branch_id: userData?.active_branch_id,
					}),
			subject_id: selectedCourse?.subject_id || subjectIdParam || undefined,
			pageable: false,
		}),
		[
			isAdmin,
			userData?.active_org_id,
			userData?.active_branch_id,
			selectedCourse?.subject_id,
			subjectIdParam,
		],
	);

	const subjectIdForFolders = selectedCourse?.subject_id || subjectIdParam;

	const { data: testFolders, isLoading: isFoldersLoading } =
		useTestFolderControllerGetResource<APIResponse<TestFolderResponseDto>>(
			testFolderParams,
			{
				query: {
					enabled: isAdmin || (!!userData?.active_org_id && !!subjectIdForFolders),
					queryKey: [
						'/api/test-folder',
						isAdmin ? 'admin' : userData?.active_branch_id,
						subjectIdForFolders,
					],
					staleTime: 30_000,
				},
			},
		);

	// Test folders are hierarchical (parent_folder_id); a flat list gave no clue
	// which parent a nested folder belonged to.
	const folderNodes = useMemo(
		() =>
			buildHierarchyNodes(testFolders?.data, {
				getParentId: (folder) => folder.parent_folder_id,
				getMeta: (folder) => {
					const count = (folder._count as { tests?: number } | undefined)?.tests;
					return count ? `${count} ${t('ta test')}` : undefined;
				},
				icon: Folder,
			}),
		[testFolders, t],
	);

	return (
		<div className="p-6">
			{/* One continuous 2-col grid: hiding name/folder in append mode lets
			    Kurs + Qiyinlik darajasi flow into the same row. */}
			<div className="grid gap-4 md:grid-cols-2">
				{!isAppend && (
					<FormInput
						name="name"
						placeholder={t('Test nomini kiriting')}
						label={t('Test nomi')}
						control={control}
						isRequired
					/>
				)}

				{!isAdmin && (
					<FormField
						control={control}
						name="course_id"
						render={({ field }) => (
							<FormItem className="w-full">
								<FormLabel htmlFor="course-id">{t('Kurs')}</FormLabel>
								<FormControl>
									<ReactSelect
										id="course-id"
										value={field.value!}
										onChange={(value) => {
											userChangedCourse.current = true;
											field.onChange(value);
										}}
										createURL="/learning-hub?current=courses"
										options={courseOptions}
										refetchAfterRedirect={refetchCourses}
										isLoading={isLoading}
										isClearable={!isCoursePreset}
										isDisabled={isCoursePreset}
										isSearchable
										placeholder={t('Kursni tanlang')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				)}

				<FormField
					control={control}
					name="difficulty_level"
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Qiyinlik darajasi')}</FormLabel>
							<Select onValueChange={field.onChange} value={field.value}>
								<FormControl>
									<SelectTrigger>
										<SelectValue placeholder={t('Qiyinlik darajasini tanlang')} />
									</SelectTrigger>
								</FormControl>
								<SelectContent>
									{getDifficultyLevelOptions(t).map((option) => (
										<SelectItem key={option.value} value={option.value}>
											{option.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							<FormMessage />
						</FormItem>
					)}
				/>

				{!isAppend && (
					<FormField
						control={control}
						name="test_folder_id"
						render={({ field }) => (
							<FormItem className="w-full">
								<FormLabel>{t('Test papkasi')}</FormLabel>
								<FormControl>
									<TreeSelect
										data={folderNodes}
										value={field.value || undefined}
										onChange={(value) => field.onChange(value ?? '')}
										disabled={isFoldersLoading || (!isAdmin && !selectedCourseId)}
										placeholder={
											!isAdmin && !selectedCourseId
												? t('Avval kursni tanlang')
												: t('Test papkasini tanlang')
										}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				)}
			</div>

			{!isAppend && (
				<div className="mt-4">
					<FormField
						control={control}
						name="isPublic"
						render={({ field }) => (
							<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
								<div className="space-y-0.5">
									<FormLabel>{t('Ommaviy test')}</FormLabel>
									<FormDescription>
										{t(
											'Bu testni barcha foydalanuvchilar uchun koʻrinadigan qiling. Faqat siz tahrirlash va oʻchirish huquqiga egasiz, boshqalar faqat foydalanishi mumkin.',
										)}
									</FormDescription>
								</div>
								<FormControl>
									<Switch checked={field.value} onCheckedChange={field.onChange} />
								</FormControl>
							</FormItem>
						)}
					/>
				</div>
			)}
		</div>
	);
}
