import { type Dispatch, type FC, type SetStateAction, useEffect } from 'react';

import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	ReactSelect,
	Textarea,
	ToggleBranchSelection,
} from '@esm-front/shared-ui';

import { useFormContext } from 'react-hook-form';
import type { TestFolderFormSchemaType } from '@esm-front/shared/schema';

import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useTestFolderSubmit } from '@esm-front/shared/hooks';
import {
	useCourseControllerGetResource,
	useSubjectControllerFindAll,
	useTestFolderControllerFindOne,
	useTestFolderControllerGetResource,
	useOrganizationControllerGetAllBranchesByOrgId,
	type TestFolderResponseDto,
	type SubjectResponseDto,
	type CreatorType,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import type { TBranch, TCourse } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';

interface TestFolderFormProps {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly userData: {
		id: string;
		active_org_id: string;
		active_branch_id?: string;
	};
	readonly defaultCourseId?: string;
	readonly defaultSubjectId?: string;
	readonly creatorType?: CreatorType;
}

export const TestFolderForm: FC<TestFolderFormProps> = ({
	setOpen,
	userData,
	defaultCourseId,
	defaultSubjectId,
	creatorType = 'CLIENT',
}) => {
	const { t } = useTranslation();

	const form = useFormContext<TestFolderFormSchemaType>();

	const {
		handleSubmit,
		formState: { isDirty, isValid },
		control,
		reset,
		watch,
		setValue,
	} = form;

	const [id] = useQueryState('folder_id', parseAsString.withDefault(''));

	const checkIsDirty = !isDirty || !isValid;

	// Fetch courses
	const { data: courses, isLoading: coursesLoading } =
		useCourseControllerGetResource<APIResponse<TCourse>>(
			{
				page: PAGE_START,
				take: TAKE_DATA_LIMIT,
				branch_id: userData?.active_branch_id as string,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	const courseOptions = useCreateSelectOptions(courses?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// Fetch subjects
	const { data: subjects, isLoading: subjectsLoading } =
		useSubjectControllerFindAll<Array<SubjectResponseDto>>(undefined, {
			query: {
				queryKey: ['subject'],
			},
		});

	const subjectOptions = useCreateSelectOptions(subjects, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	// Auto-select subject when course is selected (course has subject_id)
	const selectedCourseId = watch('course_id');

	useEffect(() => {
		if (selectedCourseId && courses?.data) {
			const selectedCourse = courses.data.find(
				(c: TCourse) => c.id === selectedCourseId,
			);
			if (selectedCourse?.subject_id) {
				setValue('subject_id', selectedCourse.subject_id, {
					shouldDirty: true,
				});
			}
		}
	}, [selectedCourseId, courses?.data, setValue]);

	// Fetch branches
	const { data: branches, isLoading: branchesLoading } =
		useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
			userData?.active_org_id as string,
			{
				query: {
					enabled: !!userData?.active_org_id,
					queryKey: ['branches', { orgId: userData?.active_org_id }],
				},
			},
		);

	const branchOptions = useCreateSelectOptions(branches, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// Fetch parent folders for hierarchy
	const { data: folders, isLoading: foldersLoading } =
		useTestFolderControllerGetResource<APIResponse<TestFolderResponseDto>>(
			{
				org_id: userData?.active_org_id as string,
				course_id: selectedCourseId || undefined,
				pageable: false,
			},
			{
				query: {
					enabled: !!userData?.active_org_id,
					queryKey: [
						'test-folders',
						userData?.active_org_id,
						selectedCourseId,
						'all',
					],
				},
			},
		);

	const folderOptions = useCreateSelectOptions(folders?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// Fetch single folder data for editing
	const { data: singleFolder, isLoading } =
		useTestFolderControllerFindOne(id, {
			query: {
				enabled: !!id,
			},
		});

	const { onSubmit, isPending } = useTestFolderSubmit({
		setOpen,
		userData,
		creatorType,
	});

	// Handle folder data population for editing
	useEffect(() => {
		if (singleFolder && id) {
			reset({
				name: singleFolder.name,
				description: singleFolder.description ?? undefined,
				course_id: singleFolder.course_id ?? undefined,
				subject_id: singleFolder.subject_id ?? undefined,
				branches: singleFolder.branches || [],
				parent_folder_id: singleFolder.parent_folder_id ?? undefined,
			});
		} else {
			reset({
				name: '',
				description: '',
				course_id: defaultCourseId ?? undefined,
				subject_id: defaultSubjectId ?? undefined,
				branches: userData?.active_branch_id
					? [userData.active_branch_id]
					: [],
				parent_folder_id: undefined,
			});
		}
	}, [singleFolder, id, reset, userData, defaultCourseId, defaultSubjectId]);

	return (
		<>
			{isLoading ? (
				<FullScreenLoader />
			) : (
				<form
					autoComplete="off"
					className="flex h-full flex-col"
					onSubmit={handleSubmit(onSubmit)}
				>
					<div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4">
						<FormInput
							control={control}
							isRequired={true}
							name="name"
							label={t("To'plam nomi")}
							placeholder={t('Masalan: Reading testlari')}
						/>

						<FormField
							control={form.control}
							name="description"
							render={({ field }) => (
								<FormItem>
									<FormLabel>
										{t('Tavsif (ixtiyoriy)')}
									</FormLabel>
									<Textarea
										placeholder={t(
											"To'plam haqida qisqacha ma'lumot",
										)}
										className="resize-none text-sm"
										rows={3}
										{...field}
									/>
									<FormMessage />
								</FormItem>
							)}
						/>

						{creatorType !== 'ADMINISTRATION' && (
							<FormField
								control={control}
								name="course_id"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel htmlFor="course-id">
											{t('Kurs')}
										</FormLabel>
										<FormControl>
											<ReactSelect
												id="course-id"
												value={field.value!}
												onChange={field.onChange}
												options={courseOptions}
												isLoading={coursesLoading}
												isClearable={!defaultCourseId}
												isDisabled={!!defaultCourseId}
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
							name="subject_id"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel isRequired htmlFor="subject-id">
										{t('Fan')}
									</FormLabel>
									<FormControl>
										<ReactSelect
											id="subject-id"
											value={field.value!}
											onChange={field.onChange}
											options={subjectOptions}
											isLoading={subjectsLoading}
											isDisabled={!!defaultSubjectId}
											isSearchable
											placeholder={t('Fanni tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{creatorType !== 'ADMINISTRATION' && (
							<FormField
								control={control}
								name="branches"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel isRequired>
											{t('Filial')}
										</FormLabel>
										<FormControl>
											<ReactSelect
												{...field}
												options={branchOptions}
												placeholder={t(
													'Filiallarini tanlang',
												)}
												isLoading={branchesLoading}
												menuPlacement="top"
												inputId="branches"
												isClearable={true}
												isMulti={true}
											/>
										</FormControl>
										<ToggleBranchSelection
											field={field}
											options={branchOptions}
										/>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}

						<FormField
							name="parent_folder_id"
							control={control}
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel htmlFor="parent-folder-id">
										{t("Asosiy to'plam")}
									</FormLabel>
									<FormControl>
										<ReactSelect
											inputId="parent-folder-id"
											value={field.value}
											onChange={field.onChange}
											options={folderOptions}
											isLoading={foldersLoading}
											isClearable={true}
											isSearchable={true}
											placeholder={t(
												"Asosiy to'plamni tanlang",
											)}
											isOptionDisabled={(option) =>
												option.value === id
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<CredenzaFooter className="border-t bg-background">
						<div className="flex w-full gap-4 p-4">
							<CredenzaClose asChild>
								<Button
									type="reset"
									disabled={isPending}
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								className="w-full"
								disabled={checkIsDirty}
								loading={isPending}
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</>
	);
};
