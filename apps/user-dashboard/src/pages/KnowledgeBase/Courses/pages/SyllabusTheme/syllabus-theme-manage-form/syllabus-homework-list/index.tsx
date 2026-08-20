import {
	CreateHomeworkDtoIeltsTestScope,
	HomeworkType,
	type TestEntityTestType,
	useTestControllerFindOne,
	type TestSectionEntity,
	type TestSectionEntitySkillType,
} from '@esm-front/shared';
import {
	Button,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	MinimalTiptapEditor,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import type { TSyllabusThemeHomework } from '@esm-front/shared/types';
import { convertMinutesToTime } from '@esm-front/shared/utils';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import {
	BookText,
	FileUp,
	FlaskConical,
	Languages,
	PlusIcon,
	Trash2Icon,
} from 'lucide-react';
import { useEffect } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { assignmentTypeSelector } from '../constants';
import { AssignmentTypeSelector } from '../fields/assignmentTypeSelector';
import { FileUploadField } from '../fields/file-fields/file-upload-field';
import {
	IELTSSectionsSelector,
	IELTSSkillsSelector,
	IELTSTestScopeSelector,
} from '../fields/ielts-fields';
import { TestSelector } from '../fields/test-fields/test-select-field';
import { VocabularyDeckSelector } from '../fields/vocabulary-fields/vocabulary-deck-selector';
import type { TSyllabusFormValuesSchema } from '../schema';

const HOMEWORK_TYPE_CONFIG: Record<
	string,
	{
		icon: typeof BookText;
		color: string;
		bg: string;
		border: string;
		accent: string;
	}
> = {
	[HomeworkType.TEXT]: {
		icon: BookText,
		color: 'text-blue-600 dark:text-blue-400',
		bg: 'bg-blue-50 dark:bg-blue-950/30',
		border: 'border-blue-200/60 dark:border-blue-800/40',
		accent: 'bg-blue-500',
	},
	[HomeworkType.FILE]: {
		icon: FileUp,
		color: 'text-amber-600 dark:text-amber-400',
		bg: 'bg-amber-50 dark:bg-amber-950/30',
		border: 'border-amber-200/60 dark:border-amber-800/40',
		accent: 'bg-amber-500',
	},
	[HomeworkType.TEST]: {
		icon: FlaskConical,
		color: 'text-emerald-600 dark:text-emerald-400',
		bg: 'bg-emerald-50 dark:bg-emerald-950/30',
		border: 'border-emerald-200/60 dark:border-emerald-800/40',
		accent: 'bg-emerald-500',
	},
	[HomeworkType.VOCABULARY]: {
		icon: Languages,
		color: 'text-violet-600 dark:text-violet-400',
		bg: 'bg-violet-50 dark:bg-violet-950/30',
		border: 'border-violet-200/60 dark:border-violet-800/40',
		accent: 'bg-violet-500',
	},
};

interface SyllabusHomeworkListProps {
	themeIndex: number;
	singleSyllabusTheme: TSyllabusThemeHomework;
	courseId?: string;
	hasVocabulary?: boolean;
}

function IELTSHomeworkFields({
	themeIndex,
	homeworkIndex,
	testId,
}: {
	themeIndex: number;
	homeworkIndex: number;
	testId?: string;
}) {
	const { control, setValue } = useFormContext<TSyllabusFormValuesSchema>();

	const { data: testData } = useTestControllerFindOne(testId as string, {
		query: {
			enabled: !!testId,
		},
	});

	const testType = testData?.test_type as TestEntityTestType | undefined;

	const ieltsTestScope = useWatch({
		control,
		name: `themes.${themeIndex}.homeworks.${homeworkIndex}.ielts_test_scope`,
	});

	// Auto-select all sections and update test_count when FULL_TEST is selected
	useEffect(() => {
		if (
			ieltsTestScope === CreateHomeworkDtoIeltsTestScope.FULL_TEST &&
			testData?.sections &&
			testData.sections.length > 0
		) {
			const allSections = testData.sections;
			const allSectionIds = allSections.map(
				(section: TestSectionEntity) => section.id,
			);
			const allSkills = [
				...new Set(
					allSections
						.map((section: TestSectionEntity) => section.skill_type)
						.filter(
							(skill): skill is TestSectionEntitySkillType => skill !== undefined,
						),
				),
			];

			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_section_ids`,
				allSectionIds,
			);
			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_skills`,
				allSkills as any,
			);

			// Calculate total questions for all sections
			const totalQuestions = allSections.reduce(
				(sum: number, section: TestSectionEntity) => {
					if (section.total_questions) return sum + section.total_questions;
					return (
						sum +
						(section.question_groups?.reduce(
							(gSum, group) => gSum + (group.questions?.length ?? 0),
							0,
						) ?? 0)
					);
				},
				0,
			);
			if (totalQuestions > 0) {
				setValue(
					`themes.${themeIndex}.homeworks.${homeworkIndex}.test_count`,
					totalQuestions,
				);
				setValue(
					`themes.${themeIndex}.homeworks.${homeworkIndex}._max_test_count`,
					totalQuestions,
				);
			}

			// Calculate total duration from all sections
			const totalDuration = allSections.reduce(
				(sum: number, section: TestSectionEntity) =>
					sum + (section.time_limit_minutes ?? 0),
				0,
			);
			setValue(
				`themes.${themeIndex}.homeworks.${homeworkIndex}.test_duration`,
				totalDuration,
			);
		}
	}, [ieltsTestScope, testData, setValue, themeIndex, homeworkIndex]);

	return (
		<>
			<IELTSTestScopeSelector
				themeIndex={themeIndex}
				homeworkIndex={homeworkIndex}
				testType={testType}
			/>
			<IELTSSkillsSelector
				themeIndex={themeIndex}
				homeworkIndex={homeworkIndex}
				testType={testType}
			/>
			<IELTSSectionsSelector
				themeIndex={themeIndex}
				homeworkIndex={homeworkIndex}
				testType={testType}
			/>
		</>
	);
}

export function SyllabusHomeworkList({
	themeIndex,
	singleSyllabusTheme,
	courseId,
	hasVocabulary = false,
}: SyllabusHomeworkListProps) {
	const { control, setValue } = useFormContext<TSyllabusFormValuesSchema>();
	const {
		fields: homeworkFields,
		append,
		remove,
	} = useFieldArray({
		control,
		name: `themes.${themeIndex}.homeworks`,
	});
	const { userData } = useUserStore();

	const { t } = useTranslation();
	const allOptions = assignmentTypeSelector(t);
	const options = hasVocabulary
		? allOptions
		: allOptions.filter((opt) => opt.value !== HomeworkType.VOCABULARY);

	// Watch all homework types at once
	const homeworks = useWatch({
		control,
		name: `themes.${themeIndex}.homeworks`,
		defaultValue: homeworkFields,
	});

	// Handle automatic submission type setting for TEST and VOCABULARY types
	useEffect(() => {
		homeworks?.forEach((homework, homeworkIndex) => {
			if (
				homework?.type === HomeworkType.TEST &&
				homework?.submission_type !== HomeworkType.TEST
			) {
				setValue(
					`themes.${themeIndex}.homeworks.${homeworkIndex}.submission_type`,
					HomeworkType.TEST,
				);
			}
			if (
				homework?.type === HomeworkType.VOCABULARY &&
				homework?.submission_type !== HomeworkType.VOCABULARY
			) {
				setValue(
					`themes.${themeIndex}.homeworks.${homeworkIndex}.submission_type`,
					HomeworkType.VOCABULARY,
				);
			}
		});
	}, [homeworks, setValue, themeIndex]);

	function handleAddHomework() {
		append({
			type: HomeworkType.TEXT,
			file_id: '',
			file_url: '',
			test_id: '',
			test_count: 0,
			test_duration: 0,
			max_score: 100,
			description: '',
			deadline: new Date(),
			has_deadline: false,
			submission_type: HomeworkType.TEXT,
			vocabulary_card_ids: [],
			ielts_test_scope: CreateHomeworkDtoIeltsTestScope.FULL_TEST,
			selected_skills: [],
			selected_section_ids: [],
		});
	}

	return (
		<div className="space-y-3">
			{/* Homework section header */}
			{homeworkFields.length > 0 && (
				<div className="flex items-center gap-3 px-1">
					<div className="h-px flex-1 bg-gradient-to-r from-transparent via-border/60 to-transparent" />
					<span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/50">
						{t('Vazifalar')}
					</span>
					<div className="h-px flex-1 bg-gradient-to-r from-transparent via-border/60 to-transparent" />
				</div>
			)}

			{homeworkFields.map((homework, homeworkIndex) => {
				const currentHomework = homeworks[homeworkIndex];
				const type = currentHomework?.type;
				const testDuration = currentHomework?.test_duration || 0;
				const maxTestCount = currentHomework?._max_test_count || 0;
				const testId = currentHomework?.test_id;
				const typeConfig =
					HOMEWORK_TYPE_CONFIG[type ?? HomeworkType.TEXT] ??
					HOMEWORK_TYPE_CONFIG[HomeworkType.TEXT];
				const TypeIcon = typeConfig.icon;

				const filteredOptions =
					type === HomeworkType.TEST
						? options.filter((opt) => opt.value === HomeworkType.TEST)
						: type === HomeworkType.VOCABULARY
							? options.filter((opt) => opt.value === HomeworkType.VOCABULARY)
							: options.filter(
									(opt) =>
										opt.value === HomeworkType.TEXT || opt.value === HomeworkType.FILE,
								);

				return (
					<div
						key={homework.id}
						className={`group relative rounded-xl border ${typeConfig.border} transition-all duration-300 hover:shadow-sm`}
					>
						{/* Color accent strip */}
						<div
							className={`absolute left-0 top-0 h-full w-0.5 ${typeConfig.accent} rounded-l-xl`}
						/>

						{/* Homework header */}
						<div
							className={`flex items-center justify-between ${typeConfig.bg} px-4 py-2.5 pl-4`}
						>
							<div className="flex items-center gap-2.5">
								<div
									className={`flex h-6 w-6 items-center justify-center rounded-lg ${typeConfig.bg} ${typeConfig.color} ring-1 ring-current/10`}
								>
									<TypeIcon className="h-3 w-3" />
								</div>
								<div className="flex items-baseline gap-1.5">
									<span className="text-xs font-medium tracking-tight">
										{t('Vazifa')} {homeworkIndex + 1}
									</span>
								</div>
							</div>
							<Button
								size="icon"
								variant="ghost"
								type="button"
								onClick={() => remove(homeworkIndex)}
								aria-label={t("Uy vazifani o'chirish")}
								className="h-6 w-6 rounded-md text-muted-foreground/40 opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-destructive/8 transition-all"
							>
								<Trash2Icon className="h-3 w-3" />
							</Button>
						</div>

						{/* Homework body */}
						<div className="flex flex-col gap-4 bg-background p-4 pl-4">
							{/* One row on sm+: type 40% / submission 40% / max score 20% */}
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
								<div className="sm:col-span-2">
									<AssignmentTypeSelector
										homeworkIndex={homeworkIndex}
										themeIndex={themeIndex}
										hasVocabulary={hasVocabulary}
									/>
								</div>
								<FormField
									control={control}
									name={`themes.${themeIndex}.homeworks.${homeworkIndex}.submission_type`}
									render={({ field }) => (
										<FormItem className="space-y-1 sm:col-span-2">
											<FormLabel>{t('Talaba jovoblari formati')}</FormLabel>
											<FormControl>
												<Select
													value={field.value}
													onValueChange={field.onChange}
													disabled={
														type === HomeworkType.TEST || type === HomeworkType.VOCABULARY
													}
												>
													<SelectTrigger className="h-max">
														<SelectValue placeholder={t('Uyga vazifa turini tanlang')} />
													</SelectTrigger>
													<SelectContent className="h-max bg-background">
														{filteredOptions.map((option) => (
															<SelectItem key={option.value} value={option.value}>
																{option.label}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								{/* Max score — applies to every homework type */}
								<div className="sm:col-span-1">
									<FormNumberInput
										label={t('Maksimal ball')}
										name={`themes.${themeIndex}.homeworks.${homeworkIndex}.max_score`}
										control={control}
										placeholder={t('Maksimal ball')}
									/>
								</div>
							</div>

							{type === HomeworkType.TEXT && (
								<FormField
									control={control}
									name={`themes.${themeIndex}.homeworks.${homeworkIndex}.description`}
									render={({ field }) => (
										<FormItem className="space-y-1">
											<FormLabel>{t('Matn')}</FormLabel>
											<FormControl>
												<MinimalTiptapEditor
													organizationId={userData?.active_org_id}
													{...field}
													className="h-full min-h-56 w-full rounded-xl border-blue-200/40 focus-within:border-blue-300 dark:border-blue-800/30"
													editorContentClassName="overflow-auto h-full flex grow"
													placeholder={t('Matni kiriting')}
													editable
													editorClassName="focus:outline-none px-5 py-4 h-full grow"
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							)}

							{type === HomeworkType.TEST && (
								<div className="flex flex-col gap-3">
									<TestSelector index={themeIndex} homeworkIndex={homeworkIndex} />
									<IELTSHomeworkFields
										themeIndex={themeIndex}
										homeworkIndex={homeworkIndex}
										testId={testId}
									/>
									<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
										<div>
											<FormNumberInput
												name={`themes.${themeIndex}.homeworks.${homeworkIndex}.test_duration`}
												control={control}
												placeholder={t('Testlar davomiyligi')}
												label={t('Testlar davomyiligi')}
												isRequired
												thousandSeparator=" "
												suffix={t('Minutda')}
											/>
											<span className="mt-1 block text-muted-foreground text-xs">
												{convertMinutesToTime(testDuration)}
											</span>
										</div>
										<div>
											<FormNumberInput
												label={t('Testlar miqdori')}
												name={`themes.${themeIndex}.homeworks.${homeworkIndex}.test_count`}
												control={control}
												isRequired
												placeholder={t('Testlar miqdorini kiriting')}
												max={maxTestCount || undefined}
											/>
											{maxTestCount > 0 && (
												<span className="mt-1 block text-muted-foreground text-xs">
													{t('Maksimum')}: {maxTestCount}
												</span>
											)}
										</div>
									</div>
								</div>
							)}

							{type === HomeworkType.FILE && (
								<div className="flex flex-col gap-3">
									<FormInput
										control={control}
										defaultValue="https://"
										placeholder={t('Linkni kiriting')}
										name={`themes.${themeIndex}.homeworks.${homeworkIndex}.file_url`}
										label={t('Havola')}
									/>
									<FileUploadField
										uploadedHomeworkFile={
											singleSyllabusTheme?.homeworks?.[homeworkIndex]?.file_id ?? ''
										}
										index={themeIndex}
										homeworkIndex={homeworkIndex}
									/>
								</div>
							)}

							{type === HomeworkType.VOCABULARY && (
								<VocabularyDeckSelector
									themeIndex={themeIndex}
									homeworkIndex={homeworkIndex}
									courseId={courseId}
								/>
							)}
						</div>
					</div>
				);
			})}

			<Button
				type="button"
				icon={<PlusIcon className="h-3.5 w-3.5" />}
				className="w-full rounded-xl border border-dashed border-border/50 bg-transparent py-2.5 text-muted-foreground/50 hover:text-primary hover:border-primary/30 hover:bg-primary/[0.03] transition-all duration-300"
				variant="ghost"
				size="sm"
				full
				onClick={handleAddHomework}
			>
				{t("Uy vazifa qo'shish")}
			</Button>
		</div>
	);
}
