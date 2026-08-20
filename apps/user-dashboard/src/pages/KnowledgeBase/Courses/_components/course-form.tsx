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
	FormNumberInput,
	FullScreenLoader,
	HintCoverInfo,
	ReactSelect,
	Switch,
	Textarea,
} from '@esm-front/shared-ui';

import { useFormContext } from 'react-hook-form';
import type { courseFormSchemaType } from '../schema';

import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	type SubjectResponseDto,
	useCourseControllerFindOne,
	useSubjectControllerFindAll,
} from '@esm-front/shared';
import { CourseTypeEnum } from '@esm-front/shared/enum';
import type { TCourse } from '@esm-front/shared/types';
import {
	convertMinutesToTime,
	convertMonthsToYears,
} from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../store/useUserDataStore';
import { useOnSubmit } from '../hooks/useOnSubmit';
import { BranchSelectField } from './fields/branch-select-field';
import { CourseFileUploadField } from './fields/course-file-upload';
import { CourseTypeField } from './fields/course-type';

const LESSON_DURATION_MIN = 20;
const LESSON_DURATION_MAX = 16 * 60;
const COURSE_DURATION_MIN = 1;
const COURSE_DURATION_MAX = 64;

interface CourseFormProps {
	readonly courses: TCourse[];
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export const CourseForm: FC<CourseFormProps> = ({ setOpen, courses }) => {
	// Initialize translation function from i18next
	const { t, i18n } = useTranslation();

	// Initialize form with Zod validation schema and React Hook Form
	const form = useFormContext<courseFormSchemaType>();

	// Initialize user data store
	const { userData } = useUserStore();

	const {
		handleSubmit,
		formState: { isDirty, isValid, errors },
		control,
		reset,
		watch,
	} = form;

	// Retrieve search parameters from the URL
	const [id] = useQueryState('id', parseAsString);

	const checkIsDirty = !isDirty || !isValid;

	// Fetch single course data if an ID is present in the URL
	const { data: singleCourse, isLoading } = useCourseControllerFindOne<TCourse>(
		id!,
		{
			query: {
				enabled: !!id,
			},
		},
	);

	// Form submission handler hook
	const { onSubmit, isPending } = useOnSubmit({
		setOpen,
	});

	// Handle course data population for editing
	useEffect(() => {
		if (singleCourse && id) {
			reset({
				code: singleCourse?.code,
				name: singleCourse?.name,
				lesson_duration: Number(singleCourse?.lesson_duration),
				course_duration: Number(singleCourse?.course_duration),
				cost: singleCourse?.cost,
				description: singleCourse?.description ?? undefined,
				course_type: singleCourse?.course_type,
				logo: singleCourse?.logo?.id! ?? null,
				branches: singleCourse?.branches,
				level_major_course: !!singleCourse?.main_course_id,
				main_course_id: singleCourse?.main_course_id ?? undefined,
				subject_id: singleCourse?.subject_id ?? undefined,
			});
		} else {
			reset({
				course_type: CourseTypeEnum.OFFLINE,
				branches: [userData?.active_branch_id],
			});
		}
	}, [singleCourse, id, reset, userData?.active_branch_id]);

	const courseOptions = useCreateSelectOptions(courses, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const { data: subjects } = useSubjectControllerFindAll<
		Array<SubjectResponseDto>
	>(undefined, {
		query: {
			queryKey: ['subject'],
		},
	});

	const subjectOptions = useCreateSelectOptions(subjects, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	return (
		<>
			{isLoading ? (
				<FullScreenLoader />
			) : (
				<form
					autoComplete="off"
					className="flex flex-col gap-4 overflow-y-auto"
					onSubmit={handleSubmit((values) => onSubmit(values, 'auto'))}
				>
					<div className="flex flex-col gap-4 px-4">
						<FormInput
							control={control}
							isRequired={true}
							name="name"
							label={t('Kurs nomi')}
							placeholder={t('Kurs nomini kiriting')}
						/>

						<FormField
							name="subject_id"
							control={control}
							render={({ field }) => (
								<FormItem className="w-full">
									<div className="flex items-center gap-2">
										<FormLabel htmlFor="subject-identifier" isRequired>
											{t('Fan')}
										</FormLabel>
										<HintCoverInfo
											suggestText={t(
												"Fanlar kurslarni to'g'ri tartibga solish va darajalarini ajratish uchun ishlatiladi. Masalan, 'English' fanida 'Beginner' yoki 'Elementary' darajalari bo'lishi mumkin. Fanlar faqat administrator tomonidan qo'shiladi. Yangi fan kerak bo'lsa, Administration Support bilan bog'laning.",
											)}
										/>
									</div>
									<FormControl>
										<ReactSelect
											inputId="subject-identifier"
											value={field.value}
											onChange={field.onChange}
											options={subjectOptions}
											isClearable={true}
											className="mb-1"
											isSearchable={true}
											placeholder={t('Fanni tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="level_major_course"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
									<div className="space-y-0.5 flex items-center gap-1">
										<FormLabel>
											{t('Bu kurs boshqa bir asosiy kursning darajasimi')}
										</FormLabel>
										<HintCoverInfo
											suggestText={t(
												"Agar bu kurs, masalan, 'English' kursining 'Beginner' yoki 'Elementary' darajasi bo'lsa, uni asosiy kursga biriktirish uchun belgilang.",
											)}
										/>
									</div>
									<FormControl>
										<Switch checked={field.value} onCheckedChange={field.onChange} />
									</FormControl>
								</FormItem>
							)}
						/>

						{watch('level_major_course') && (
							<FormField
								control={control}
								name="main_course_id"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t('Asosiy kurs')}</FormLabel>
										<FormControl>
											<ReactSelect
												value={field.value}
												onChange={field.onChange}
												isClearable={true}
												placeholder={t('Asosiy kurs tanlang')}
												options={courseOptions}
												isOptionDisabled={(option) => option.value === id}
											/>
										</FormControl>
									</FormItem>
								)}
							/>
						)}

						<div className="flex items-center justify-between gap-2">
							<FormInput
								control={control}
								name="code"
								isRequired={true}
								label={t('Kurs kodi')}
								placeholder={t('Kurs kodini kiriting')}
								containerClassName="w-1/2"
							/>
							<CourseTypeField />
						</div>
						<CourseFileUploadField course={singleCourse!} setOpen={setOpen} />
						<div className="flex items-start gap-2 flex-col">
							<FormNumberInput
								isRequired={true}
								label={t('Darslar davomiyligi')}
								className="text-sm"
								placeholder={t('Darslar davomiyligini kiriting')}
								control={form.control}
								name="lesson_duration"
								max={LESSON_DURATION_MAX}
								min={LESSON_DURATION_MIN}
								thousandSeparator=" "
								suffix={t('Min')}
							/>
							<p className="text-sm">
								{!errors?.lesson_duration &&
									watch('lesson_duration') &&
									convertMinutesToTime(watch('lesson_duration'), i18n?.language)}
							</p>
							<FormNumberInput
								isRequired={true}
								label={t('Kurs davomiyligi')}
								className="text-sm"
								placeholder={t('Kurs davomiyligini kiriting')}
								control={form.control}
								suffix={t('Oylarda')}
								name="course_duration"
								max={COURSE_DURATION_MAX}
								min={COURSE_DURATION_MIN}
								thousandSeparator=" "
							/>
							<p className="text-sm">
								{!errors?.course_duration &&
									watch('course_duration') &&
									convertMonthsToYears(watch('course_duration'), i18n?.language)}
							</p>
						</div>
						<FormNumberInput
							label={t('Kurs narxi')}
							isRequired={true}
							placeholder={t('Kurs narxini kiriting')}
							control={form.control}
							suffix={" so'm"}
							name="cost"
							thousandSeparator=" "
						/>
						{userData?.isBusinessOwner && <BranchSelectField />}
						<FormField
							control={form.control}
							name="description"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t('Kurs haqida')}</FormLabel>
									<Textarea
										placeholder={t('Bu yerda kurs haqida izoh qoldirishingiz mumkin')}
										className="resize-none text-sm"
										{...field}
									/>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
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
							<Button className="w-full" disabled={checkIsDirty} loading={isPending}>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</>
	);
};
