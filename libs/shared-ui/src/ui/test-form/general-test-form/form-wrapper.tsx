import {
	CreateTestDtoTestType,
	useTestControllerFindOne,
	useCourseControllerGetResource,
} from '@esm-front/shared';
import type { APIResponse, TCourse } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import {
	Card,
	cn,
	Form,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import { AICreateTab } from '../ai-create-tab';
import { ExistingTestPicker } from './existing-test-picker';
import { GeneralTestMetadata } from './general-test-metadata';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useNavigate } from 'react-router-dom';
import { Bot, FilePlus2, ListPlus, PenLine } from 'lucide-react';
import {
	generalTestFormSchema,
	type GeneralTestFormSchemaType,
	type GeneralQuestionTypeEnum,
	GeneralQuestionType,
} from '@esm-front/shared/schema';
import { Button } from '@esm-front/shared-ui';
import {
	useGeneralTestSubmitHandler,
	useTestContext,
} from '@esm-front/shared/hooks';
import type { GeneratedQuestion } from '@esm-front/shared/hooks';
import GeneralTestForm from './index';
import { useFormLoadingState } from '@esm-front/shared/hooks';

type TabValue = 'manual' | 'ai';

export default function GeneralTestFormWrapper() {
	const { t } = useTranslation();
	const [testId, setTestId] = useQueryState('testId', parseAsString);
	const [courseId] = useQueryState('course_id', parseAsString);
	const [testFolderId] = useQueryState('test_folder_id', parseAsString);
	const [createTab, setCreateTab] = useQueryState('createTab', parseAsString);
	const currentTab = (createTab as TabValue) || 'manual';
	const { readOnly, userData, testListUrl } = useTestContext();
	const [target, setTarget] = useQueryState('target', parseAsString);
	// Plain Edit (entered from the test list) has a testId but no target param.
	const isPlainEdit = !!testId && target !== 'existing';
	const isAppend = target === 'existing';
	const showTargetToggle = !readOnly && !isPlainEdit;
	const navigate = useNavigate();

	const { data: existingTest, isLoading: isLoadingTest } =
		useTestControllerFindOne(testId as string, {
			query: { enabled: !!testId },
		});

	const { showLoading } = useFormLoadingState(
		isLoadingTest,
		!!testId,
		!!existingTest,
	);

	const form = useForm<GeneralTestFormSchemaType>({
		resolver: zodResolver(generalTestFormSchema(t)),
		defaultValues: {
			test_type: CreateTestDtoTestType.GENERAL,
			course_id: courseId || undefined,
			test_folder_id: testFolderId || undefined,
			isPublic: false,
			difficulty_level: 'MEDIUM',
			questions: [],
		},
		shouldFocusError: true,
	});

	// Derive subjectId from selected course (React Query cache hit — same query as metadata)
	const selectedCourseId = form.watch('course_id');
	const { data: courses } = useCourseControllerGetResource<APIResponse<TCourse>>(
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
	const subjectId = useMemo(
		() =>
			courses?.data?.find((c: TCourse) => c.id === selectedCourseId)?.subject_id ||
			'',
		[courses?.data, selectedCourseId],
	);

	const pendingJobCleanupRef = useRef<(() => void) | null>(null);

	const { handleOnSubmit, isPending } = useGeneralTestSubmitHandler(
		form.reset,
		() => {
			pendingJobCleanupRef.current?.();
			pendingJobCleanupRef.current = null;
			// Clear the "new" highlight once questions are persisted (append mode
			// stays on the page after save, so markers must be reset here).
			const current = form.getValues('questions') as Array<{
				__isNew?: boolean;
			}>;
			if (current?.some((q) => q.__isNew)) {
				form.setValue(
					'questions',
					current.map(({ __isNew, ...rest }) => rest) as never,
					{ shouldDirty: false },
				);
			}
		},
		isAppend,
	);

	const { fields: questionsFields, append } = useFieldArray({
		control: form.control,
		name: 'questions',
	});

	const handleAIQuestionsGenerated = useCallback(
		(aiQuestions: GeneratedQuestion[], cleanup?: () => void) => {
			if (cleanup) {
				pendingJobCleanupRef.current = cleanup;
			}
			const baseIndex = questionsFields.length;
			const newQuestions = aiQuestions.map((q, i) => {
				const options = q.question_config?.options as
					| Array<{ text: string; is_correct: boolean }>
					| undefined;

				const testVariants = options?.length
					? options.map((opt) => ({ name: opt.text, is_correct: opt.is_correct }))
					: [];

				const correctAnswers = q.question_config?.correct_answers as
					| string[]
					| undefined;
				const isFillInBlank = q.question_type === GeneralQuestionType.FILL_IN_BLANK;
				const blanks =
					isFillInBlank && correctAnswers?.length
						? [
								{
									id: `blank-${Date.now()}-${i}`,
									position: 0,
									correctAnswers,
									caseSensitive: false,
								},
							]
						: undefined;

				return {
					question_number: baseIndex + i + 1,
					question_text: q.question_text,
					question_type:
						q.question_type as (typeof GeneralQuestionType)[keyof typeof GeneralQuestionType],
					points: q.points || 1,
					explanation: q.explanation || '',
					test_variants: testVariants,
					question_config: blanks ? { blanks } : undefined,
					tags: q.tags || [],
				};
			});
			// Mark this batch as new+unsaved so the builder highlights and scrolls
			// to it. The flag is transient — stripped after save, never sent to the API.
			append(newQuestions.map((q) => ({ ...q, __isNew: true })) as never);
			setCreateTab('manual');
		},
		[questionsFields.length, append, setCreateTab],
	);

	useEffect(() => {
		if (existingTest && testId) {
			const testData = existingTest;
			const apiQuestions = testData.questions || [];

			const formQuestions = apiQuestions.map((question: any, index: number) => {
				const test_variants =
					question.question_config?.options?.map((option: any) => ({
						name: option.text,
						photo_id: option.photo_id,
						is_correct: option.isCorrect,
					})) || [];

				return {
					id: question.id,
					question_number: index + 1,
					question_text: question.question_text,
					question_type: question.question_type as GeneralQuestionTypeEnum,
					points: question.points,
					explanation: question.explanation || '',
					photo_id: question.photo_id,
					question_config: question.question_config,
					test_variants,
					difficulty_level: question.difficulty_level,
					tags: question.tags || [],
				};
			});

			const difficultyLevel = apiQuestions[0]?.difficulty_level || 'MEDIUM';

			form.reset({
				name: testData.name,
				course_id: testData.course_id,
				test_folder_id: testData.test_folder_id || undefined,
				test_type: CreateTestDtoTestType.GENERAL,
				isPublic: testData.isPublic ?? false,
				difficulty_level: difficultyLevel,
				questions: formQuestions,
			});
		}
	}, [existingTest, testId, form]);

	const handleSubmitWithLogging = form.handleSubmit(handleOnSubmit);

	const handleTargetChange = (value: string) => {
		setTarget(value);
		if (value === 'new') {
			// Leaving append mode: drop the selected test and reset to blank.
			setTestId(null);
			form.reset({
				test_type: CreateTestDtoTestType.GENERAL,
				course_id: courseId || undefined,
				test_folder_id: testFolderId || undefined,
				isPublic: false,
				difficulty_level: 'MEDIUM',
				questions: [],
			});
		}
	};

	return (
		<Form {...form}>
			<form onSubmit={handleSubmitWithLogging}>
				<div className="mx-auto w-full max-w-7xl space-y-5 px-4 pt-5 pb-28">
					{/* Intent — WHAT you're doing. Cards, not tabs, so it reads as a
					    top-level fork and never blends with the how-toggle below. */}
					{showTargetToggle && (
						<div className="grid gap-3 sm:grid-cols-2">
							{[
								{
									value: 'new' as const,
									icon: FilePlus2,
									title: t('Yangi test'),
									desc: t('Noldan yangi test tuzing'),
								},
								{
									value: 'existing' as const,
									icon: ListPlus,
									title: t('Mavjud testga qoʻshish'),
									desc: t('Savollarni mavjud testga qoʻshing'),
								},
							].map((opt) => {
								const selected = opt.value === (isAppend ? 'existing' : 'new');
								const Icon = opt.icon;
								return (
									<button
										key={opt.value}
										type="button"
										aria-pressed={selected}
										onClick={() => handleTargetChange(opt.value)}
										className={cn(
											'flex items-start gap-3 rounded-xl border p-4 text-left transition-all',
											selected
												? 'border-primary bg-primary/5 ring-1 ring-primary/20'
												: 'border-border hover:border-primary/40 hover:bg-muted/40',
										)}
									>
										<span
											className={cn(
												'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
												selected
													? 'bg-primary text-primary-foreground'
													: 'bg-muted text-muted-foreground',
											)}
										>
											<Icon className="h-4 w-4" />
										</span>
										<span className="space-y-0.5">
											<span className="block text-sm font-medium leading-tight">
												{opt.title}
											</span>
											<span className="block text-xs text-muted-foreground">
												{opt.desc}
											</span>
										</span>
									</button>
								);
							})}
						</div>
					)}

					{/* One unified form — shared fields, then the chosen builder */}
					<Card className="overflow-hidden">
						<GeneralTestMetadata isAppend={isAppend} />

						{isAppend && (
							<div className="px-6 pb-2">
								<ExistingTestPicker />
							</div>
						)}

						{isAppend && !testId ? (
							<div className="border-t p-6 text-center text-sm text-muted-foreground">
								{t('Avval mavjud testni tanlang')}
							</div>
						) : (
							/* How — the question-building method. A segmented control nested
							   inside the card, right above the builder it governs. */
							<Tabs value={currentTab} onValueChange={(value) => setCreateTab(value)}>
								{!readOnly && (
									<div className="border-t px-6 pt-4">
										<p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
											{t("Savollarni qo'shish usuli")}
										</p>
										<TabsList className="grid w-full grid-cols-2">
											<TabsTrigger value="manual" className="gap-2">
												<PenLine className="h-4 w-4" />
												{t("Qo'lda yaratish")}
											</TabsTrigger>
											<TabsTrigger value="ai" className="gap-2">
												<Bot className="h-4 w-4" />
												{t('AI orqali yaratish')}
											</TabsTrigger>
										</TabsList>
									</div>
								)}

								<TabsContent
									value="manual"
									className="mt-0 duration-300 animate-in fade-in-50 slide-in-from-bottom-1"
								>
									<GeneralTestForm isLoadingTest={showLoading} />
								</TabsContent>

								<TabsContent
									value="ai"
									className="mt-0 duration-300 animate-in fade-in-50 slide-in-from-bottom-1"
								>
									<AICreateTab
										subjectId={subjectId}
										testId={testId || undefined}
										onQuestionsGenerated={handleAIQuestionsGenerated}
									/>
								</TabsContent>
							</Tabs>
						)}
					</Card>
				</div>
				{/* Submit Buttons - only in manual tab */}
				{!readOnly && currentTab === 'manual' && (
					<div className="fixed bottom-0 left-0 right-0 z-10 border-t bg-background/95 backdrop-blur-sm">
						<div className="flex h-16 w-full items-center justify-end gap-4 px-6">
							<Button
								variant="outline"
								type="button"
								onClick={() => navigate(testListUrl || '/learning-hub/tests')}
								className="rounded-lg shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>

							<Button
								type="submit"
								className="rounded-lg"
								disabled={isPending || (isAppend && !existingTest)}
							>
								{isPending ? t('Saqlanmoqda...') : t('Saqlash')}
							</Button>
						</div>
					</div>
				)}
			</form>
		</Form>
	);
}
