import {
	FormControl,
	FormDescription,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
	Switch,
	TreeSelect,
	buildHierarchyNodes,
} from '@esm-front/shared-ui';
import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	useCourseControllerGetResource,
	useTestFolderControllerGetResource,
	type TestFolderResponseDto,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import type { TCourse } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useTestContext } from '@esm-front/shared/hooks';
import { useEffect, useMemo, useRef } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { Folder } from 'lucide-react';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';

export default function IELTSTestMetadata() {
	const { t } = useTranslation();
	const { userData, creatorType } = useTestContext();
	const [courseIdParam] = useQueryState('course_id', parseAsString);
	const [subjectIdParam] = useQueryState('subject_id', parseAsString);
	const isCoursePreset = !!courseIdParam;
	const isAdmin = creatorType === 'ADMINISTRATION';

	const { data: courses, isLoading } = useCourseControllerGetResource<
		APIResponse<TCourse>
	>(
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

	const form = useFormContext<IELTSTestFormSchemaType>();
	const { control, watch } = form;

	const selectedCourseId = watch('course_id');
	const selectedCourse = useMemo(
		() => courses?.data?.find((c: TCourse) => c.id === selectedCourseId),
		[courses?.data, selectedCourseId],
	);

	const prevCourseIdRef = useRef<string | null | undefined>(null);
	const isFormReady = useRef(false);
	useEffect(() => {
		if (isAdmin) return;
		if (!isFormReady.current) {
			prevCourseIdRef.current = selectedCourseId;
			if (selectedCourseId) {
				isFormReady.current = true;
			}
			return;
		}
		if (prevCourseIdRef.current !== selectedCourseId) {
			form.setValue('test_folder_id', '');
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

	const { data: testFolders, isLoading: isFoldersLoading } =
		useTestFolderControllerGetResource<APIResponse<TestFolderResponseDto>>(
			testFolderParams,
			{
				query: {
					enabled:
						isAdmin || (!!userData?.active_org_id && !!selectedCourse?.subject_id),
					queryKey: ['/api/test-folder', testFolderParams],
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
		<div className="border-b bg-white px-6 py-4 shadow-sm">
			<div className="mx-auto max-w-7xl">
				<div className="mb-3 flex items-center justify-between">
					<h2 className="font-semibold text-lg">{t('IELTS Academic Test')}</h2>
				</div>

				{/* Test Name and Course in a single row */}
				<div className="grid gap-4 md:grid-cols-2">
					{/* Test Name */}
					<FormInput
						name="name"
						placeholder={t('Test nomini kiriting')}
						label={t('Test nomi')}
						control={control}
						isRequired
					/>

					{/* Course Selection */}
					{!isAdmin && (
						<FormField
							control={control}
							name="course_id"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel isRequired>{t('Kurs')}</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											value={field.value || undefined}
											options={courseOptions}
											isLoading={isLoading}
											placeholder={t('Kursni tanlang')}
											isClearable={!isCoursePreset}
											isDisabled={isCoursePreset}
											isSearchable
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					)}
				</div>

				{/* Test Folder Selection */}
				<div className="mt-4">
					<FormField
						control={control}
						name="test_folder_id"
						render={({ field }) => (
							<FormItem className="w-full">
								<FormLabel isRequired>{t('Test papkasi')}</FormLabel>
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
				</div>

				{/* Public Test Switch */}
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
			</div>
		</div>
	);
}
