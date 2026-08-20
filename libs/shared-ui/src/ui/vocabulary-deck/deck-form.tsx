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
import type { DeckFormSchemaType } from '@esm-front/shared/schema';

import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useDeckSubmit, useVocabularyContext } from '@esm-front/shared/hooks';
import {
	type SubjectResponseDto,
	useCourseControllerGetResource,
	useDeckControllerFindOne,
	useDeckControllerGetResource,
	useOrganizationControllerGetAllBranchesByOrgId,
	useSubjectControllerFindAll,
	type DeckResponseDto,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import type { TBranch, TCourse } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';

interface DeckFormProps {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export const DeckForm: FC<DeckFormProps> = ({ setOpen }) => {
	const { t } = useTranslation();
	const { userData, creatorType, courseCreateUrl, branchCreateUrl, coursePreset } =
		useVocabularyContext();

	const form = useFormContext<DeckFormSchemaType>();

	const {
		handleSubmit,
		formState: { isDirty, isValid },
		control,
		reset,
		watch,
		setValue,
	} = form;

	// Retrieve search parameters from the URL
	const [id] = useQueryState('id', parseAsString.withDefault(''));

	const checkIsDirty = !isDirty || !isValid;

	// Fetch courses for course selection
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

	// Fetch branches for branch selection
	const {
		data: branches,
		isLoading: branchesLoading,
		refetch: refetchBranches,
	} = useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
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

	// Fetch subjects for admin subject selection
	const { data: subjects } = useSubjectControllerFindAll<
		Array<SubjectResponseDto>
	>(undefined, {
		query: {
			queryKey: ['subject'],
			enabled: creatorType === 'ADMINISTRATION',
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

	// Fetch parent decks for hierarchical structure
	const { data: decks, isLoading: decksLoading } = useDeckControllerGetResource<
		APIResponse<DeckResponseDto>
	>(
		{
			course_id: selectedCourseId,
			org_id: userData?.active_org_id as string,
			creator_type: creatorType,
			pageable: false,
		},
		{
			query: {
				enabled: !!selectedCourseId && !!userData?.active_org_id,
				queryKey: [
					'decks',
					selectedCourseId,
					userData?.active_org_id,
					creatorType,
					'all',
				],
			},
		},
	);

	const deckOptions = useCreateSelectOptions(decks?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	// Fetch single deck data if an ID is present in the URL
	const { data: singleDeck, isLoading } = useDeckControllerFindOne(id, {
		query: {
			enabled: !!id,
		},
	});

	// Form submission handler hook
	const { onSubmit, isPending } = useDeckSubmit({
		setOpen,
	});

	// Handle deck data population for editing
	useEffect(() => {
		if (singleDeck && id) {
			reset({
				name: singleDeck.name,
				description: singleDeck.description ?? undefined,
				course_id: singleDeck.course_id ?? undefined,
				branches: singleDeck.branches || [],
				subject_id: singleDeck.subject_id ?? undefined,
				parent_deck_id: singleDeck.parent_deck_id ?? undefined,
			});
		} else {
			reset({
				name: '',
				description: '',
				course_id: coursePreset?.course_id ?? undefined,
				branches: userData?.active_branch_id
					? [userData.active_branch_id]
					: [],
				subject_id: coursePreset?.subject_id ?? undefined,
				parent_deck_id: undefined,
			});
		}
	}, [singleDeck, id, reset, userData]);

	return (
		<>
			{isLoading ? (
				<FullScreenLoader />
			) : (
				<form
					autoComplete="off"
					className="flex h-full flex-col"
					onSubmit={handleSubmit(onSubmit, (errors) => console.log('Form validation errors:', errors))}
				>
					<div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4">
						<FormInput
							control={control}
							isRequired={true}
							name="name"
							label={t("To'plam nomi")}
							placeholder={t("Masalan: Umumiy so'zlar")}
						/>

						<FormField
							control={form.control}
							name="description"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t('Tavsif (ixtiyoriy)')}</FormLabel>
									<Textarea
										placeholder={t("To'plam haqida qisqacha ma'lumot")}
										className="resize-none text-sm"
										rows={3}
										{...field}
									/>
									<FormMessage />
								</FormItem>
							)}
						/>

						{creatorType === 'ADMINISTRATION' && (
							<FormField
								control={control}
								name="subject_id"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel>{t('Fan')}</FormLabel>
										<FormControl>
											<ReactSelect
												inputId="subject-id"
												value={field.value ?? undefined}
												onChange={field.onChange}
												options={subjectOptions}
												isClearable
												isSearchable
												placeholder={t('Fanni tanlang')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}

						{creatorType !== 'ADMINISTRATION' && (<FormField
							control={control}
							name="course_id"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel htmlFor="course-id" isRequired>
										{t('Kurs')}
									</FormLabel>
									<FormControl>
										<ReactSelect
											id="course-id"
											value={field.value!}
											onChange={field.onChange}
											createURL={courseCreateUrl}
											options={courseOptions}
											isLoading={coursesLoading}
											isClearable={!coursePreset?.course_id}
											isDisabled={!!coursePreset?.course_id}
											isSearchable
											placeholder={t('Kursni tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>)}

						{creatorType !== 'ADMINISTRATION' && (<FormField
							control={control}
							name="branches"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel isRequired>{t('Filial')}</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											options={branchOptions}
											placeholder={t('Filiallarini tanlang')}
											isLoading={branchesLoading}
											menuPlacement="top"
											inputId="branches"
											refetchAfterRedirect={refetchBranches}
											createURL={branchCreateUrl}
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
						/>)}

						<FormField
							name="parent_deck_id"
							control={control}
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel htmlFor="parent-deck-id">
										{t("Asosiy to'plam")}
									</FormLabel>
									<FormControl>
										<ReactSelect
											inputId="parent-deck-id"
											value={field.value}
											onChange={field.onChange}
											options={deckOptions}
											isLoading={decksLoading}
											isClearable={true}
											isSearchable={true}
											placeholder={t("Asosiy to'plamni tanlang")}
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
