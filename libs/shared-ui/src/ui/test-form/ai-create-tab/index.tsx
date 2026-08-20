import { useTestContext } from '@esm-front/shared/hooks';
import {
	useTestGeneration,
	useTestGenerationJobs,
	type GeneratedQuestion,
} from '@esm-front/shared/hooks';
import { useResourcesControllerFindAll } from '@esm-front/shared';
import { useConfirm } from '../../confirm-modal/hooks/use-confirm';
import { computeGeneralAiCanSearch } from './can-search';
import { Button } from '../../button';
import { CardContent } from '../../card';
import { Checkbox } from '../../checkbox';
import { Progress } from '../../progress';
import { Badge } from '../../badge';
import { Input } from '../../input';
import { Textarea } from '../../textarea';
import { FormLabel } from '../../form';
import { ReactSelect } from '../../react-select';
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '../../collapsible';
import {
	Drawer,
	DrawerContent,
	DrawerHeader,
	DrawerTitle,
	DrawerClose,
} from '../../drawer';
import {
	Loader2,
	Sparkles,
	CheckCircle2,
	Trash2,
	ChevronDown,
	BookOpen,
	FileText,
	Zap,
	AlertCircle,
	Eye,
	X,
} from 'lucide-react';

import React, { useCallback, useRef, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { GeneralTestFormSchemaType } from '@esm-front/shared/schema';

type FlowStep = 'INPUT' | 'GENERATING';

const SUPPORTED_QUESTION_TYPES = [
	{ value: 'SINGLE_CHOICE', labelKey: 'Bitta javobli', icon: '○' },
	{ value: 'MULTIPLE_CHOICE', labelKey: "Ko'p javobli", icon: '☑' },
	{ value: 'FILL_IN_BLANK', labelKey: "Bo'sh joyni to'ldirish", icon: '▁' },
] as const;

const STATUS_MESSAGES: Record<string, string> = {
	QUEUED: 'Navbatda kutilmoqda...',
	VALIDATING_CREDITS: 'Kredit tekshirilmoqda...',
	GENERATING_QUESTIONS: 'Savollar yaratilmoqda...',
	COMPLETED: 'Yaratish tugallandi',
	FAILED: 'Xatolik yuz berdi',
};

const STATUS_STEPS = [
	{ key: 'QUEUED', label: 'Navbat' },
	{ key: 'VALIDATING_CREDITS', label: 'Kredit' },
	{ key: 'GENERATING_QUESTIONS', label: 'Yaratish' },
	{ key: 'COMPLETED', label: 'Tayyor' },
] as const;

interface AICreateTabProps {
	subjectId: string;
	testId?: string;
	onQuestionsGenerated: (
		questions: GeneratedQuestion[],
		cleanup?: () => void,
	) => void;
}

export function AICreateTab({
	subjectId,
	testId,
	onQuestionsGenerated,
}: AICreateTabProps) {
	const { t } = useTranslation();
	const { userData, creatorType } = useTestContext();
	const confirm = useConfirm();
	const { watch, setValue } = useFormContext<GeneralTestFormSchemaType>();
	const difficultyFromForm = watch('difficulty_level');
	const testName = watch('name');
	const testFolderId = watch('test_folder_id');

	const [flowStep, setFlowStep] = useState<FlowStep>('INPUT');
	const [topic, setTopic] = useState('');
	const [content, setContent] = useState('');
	const [count, setCount] = useState(5);
	const [selectedTypes, setSelectedTypes] = useState<string[]>([
		'SINGLE_CHOICE',
	]);
	const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
	const [selectedResourceId, setSelectedResourceId] = useState<string | null>(
		null,
	);
	const [fromPage, setFromPage] = useState<number | undefined>();
	const [toPage, setToPage] = useState<number | undefined>();
	const [advancedOpen, setAdvancedOpen] = useState(false);

	const [previewOpen, setPreviewOpen] = useState(false);
	const lazyPdfViewerRef = useRef<React.LazyExoticComponent<
		React.ComponentType<{
			fileUrl: string;
			initialPage?: number;
			containerClass?: string;
		}>
	> | null>(null);
	if (!lazyPdfViewerRef.current) {
		lazyPdfViewerRef.current = React.lazy(() =>
			import('../../document-viewer').then((m) => ({
				default: m.GlobalPdfViewer,
			})),
		);
	}
	const LazyPdfViewer = lazyPdfViewerRef.current;

	const branchId = userData?.active_branch_id || '';
	const userId = userData?.id || '';
	const orgId = userData?.active_org_id || '';
	// Admin-created jobs are persisted under the platform admin branch (the
	// backend falls back when branch_id is empty — same as the start path which
	// omits it). Send an empty branch_id so list/load/delete hit that same
	// fallback instead of the admin's own active_branch_id, which would never
	// match the stored jobs.
	const generationBranchId = creatorType === 'ADMINISTRATION' ? '' : branchId;

	const { data: resourcesData } = useResourcesControllerFindAll(
		{
			branch_id: branchId,
			subject_id: subjectId,
			make_ai_readable: true,
			pageable: false,
		},
		{ query: { enabled: !!branchId && !!subjectId } },
	);
	const resources = (resourcesData as any)?.data ?? [];

	const {
		activeJobs,
		completedJobs,
		refetch: refetchJobs,
		deleteJob,
		isDeletingJob,
	} = useTestGenerationJobs({
		branchId: generationBranchId,
		userId,
		creatorType,
	});

	const {
		status,
		progress,
		questions: generatedQuestions,
		errorMessage,
		isGenerating,
		startSelectiveGeneration,
		resetGeneration,
		loadJob,
		isStarting,
		isLoadingJob,
	} = useTestGeneration({
		branchId: generationBranchId,
		userId,
		// `completedJobId` comes from the hook (SSE update or loadJob) — do NOT
		// read it from state/refs here: when a completed job is loaded from the
		// history pills, onCompleted fires synchronously before any re-render,
		// so a ref synced via useEffect would still be stale (null) and the job
		// would never be cleaned up after the test is created.
		onCompleted: (questions, completedJobId) => {
			if (questions.length > 0) {
				onQuestionsGenerated(
					questions,
					completedJobId ? () => deleteJob(completedJobId) : undefined,
				);
			}
			setFlowStep('INPUT');
		},
		onJobLoaded: (job) => {
			if (job.testName) setValue('name', job.testName);
			if (job.testFolderId) setValue('test_folder_id', job.testFolderId);
		},
	});

	const isPending = isGenerating || isStarting || isLoadingJob;
	const hasJobs = activeJobs.length > 0 || completedJobs.length > 0;
	const hasAdvancedContent = content.trim().length > 0 || selectedResourceId;

	const toggleType = (type: string) => {
		setSelectedTypes((prev) =>
			prev.includes(type) ? prev.filter((v) => v !== type) : [...prev, type],
		);
	};

	const handleStartGeneration = useCallback(async () => {
		if (!topic.trim()) return;
		if (creatorType !== 'ADMINISTRATION' && (!orgId || !branchId)) return;

		const dto = {
			...(creatorType !== 'ADMINISTRATION' && { organization_id: orgId }),
			...(creatorType !== 'ADMINISTRATION' && { branch_id: branchId }),
			creator_type: creatorType,
			subject_id: subjectId,
			user_id: userId,
			test_id: testId,
			test_name: testName?.trim() || undefined,
			test_folder_id: testFolderId || undefined,
			topic: topic.trim(),
			count,
			question_types: selectedTypes,
			difficulty_level: difficultyFromForm || 'MEDIUM',
			content: content.trim() || undefined,
			resource_id: selectedResourceId || undefined,
			from_page: fromPage || undefined,
			to_page: toPage || undefined,
			selected_questions: selectedTypes.map((type) => ({
				question_text: topic.trim(),
				question_type: type,
				difficulty_level: difficultyFromForm || 'MEDIUM',
				match_type: 'NONE' as const,
			})),
		};

		setSelectedJobId(null);
		try {
			// Advance to the progress step only once the job actually starts.
			// startSelectiveGeneration re-throws on failure (validation, credits,
			// network) after the hook sets errorMessage — so on error we stay on
			// the INPUT step (which surfaces that error) instead of stranding the
			// user on a stuck "Jarayon" screen.
			await startSelectiveGeneration(dto as any);
			setFlowStep('GENERATING');
		} catch {
			setFlowStep('INPUT');
		}
	}, [
		topic,
		content,
		count,
		selectedTypes,
		difficultyFromForm,
		orgId,
		branchId,
		subjectId,
		userId,
		testId,
		selectedResourceId,
		fromPage,
		toPage,
		startSelectiveGeneration,
		creatorType,
	]);

	const handleLoadJob = useCallback(
		async (job: { job_id: string; topic: string }) => {
			setSelectedJobId(job.job_id);
			setTopic(job.topic);
			setFlowStep('GENERATING');
			await loadJob(job.job_id);
			refetchJobs();
		},
		[loadJob, refetchJobs],
	);

	const handleDeleteJob = useCallback(
		(jobId: string, event: React.MouseEvent) => {
			event.stopPropagation();
			confirm({
				isPending: isDeletingJob,
				title: t("Ishni o'chirish"),
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
				body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			})
				.then(() => {
					deleteJob(jobId);
					if (selectedJobId === jobId) {
						setSelectedJobId(null);
					}
				})
				.catch(() => {});
		},
		[confirm, deleteJob, isDeletingJob, selectedJobId, t],
	);

	const handleReset = useCallback(() => {
		resetGeneration();
		setFlowStep('INPUT');
		setTopic('');
		setContent('');
		setSelectedJobId(null);
		setSelectedResourceId(null);
		setFromPage(undefined);
		setToPage(undefined);
	}, [resetGeneration]);

	// Back to the input step after a failed job, keeping the user's input so
	// they can adjust and retry (unlike handleReset, which clears everything).
	const handleBackToInput = useCallback(() => {
		resetGeneration();
		setFlowStep('INPUT');
	}, [resetGeneration]);

	const canSearch = computeGeneralAiCanSearch({
		topic,
		selectedTypesCount: selectedTypes.length,
		hasTargetTest: !!testId,
		testName,
		testFolderId,
		isPending,
	});

	// Get current status step index for the stepper
	const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === status);

	return (
		<>
			<div className="space-y-4 border-t p-6">
				{/* ─── Job History (compact pills) ─── */}
				{hasJobs && flowStep === 'INPUT' && (
					<div className="space-y-2">
						<p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
							{t('Oxirgi jarayonlar')}
						</p>
						<div className="flex flex-wrap gap-2">
							{activeJobs.map((job) => (
								<button
									key={job.job_id}
									type="button"
									onClick={() => handleLoadJob(job)}
									className={`group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-all hover:border-primary/50 hover:bg-primary/5 ${
										selectedJobId === job.job_id
											? 'border-primary bg-primary/5 ring-2 ring-primary/20'
											: 'border-border'
									}`}
								>
									<span className="relative flex h-2 w-2">
										<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
										<span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
									</span>
									<span className="max-w-[150px] truncate font-medium">{job.topic}</span>
									<span className="text-xs text-muted-foreground">{job.progress}%</span>
									<span
										role="button"
										className="ml-0.5 rounded-full p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
										onClick={(e) => handleDeleteJob(job.job_id, e)}
									>
										<Trash2 className="h-3 w-3" />
									</span>
								</button>
							))}
							{completedJobs.map((job) => (
								<button
									key={job.job_id}
									type="button"
									onClick={() => handleLoadJob(job)}
									className={`group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-all hover:border-primary/50 hover:bg-primary/5 ${
										selectedJobId === job.job_id
											? 'border-primary bg-primary/5 ring-2 ring-primary/20'
											: 'border-border'
									}`}
								>
									<CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
									<span className="max-w-[150px] truncate font-medium">{job.topic}</span>
									<span className="text-xs text-muted-foreground">
										{job.questions_count} {t('ta')}
									</span>
									<span
										role="button"
										className="ml-0.5 rounded-full p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
										onClick={(e) => handleDeleteJob(job.job_id, e)}
									>
										<Trash2 className="h-3 w-3" />
									</span>
								</button>
							))}
						</div>
					</div>
				)}

				{/* ─── INPUT Step ─── */}
				{flowStep === 'INPUT' && (
					<div className="space-y-5">
						{errorMessage && (
							<div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
								<AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
								<p className="text-sm text-destructive">{errorMessage}</p>
							</div>
						)}
						{/* Primary fields */}
						<div className="grid gap-4 md:grid-cols-[1fr_120px]">
							<div className="space-y-1.5">
								<FormLabel className="text-sm font-medium">
									{t('Mavzu')} <span className="text-destructive">*</span>
								</FormLabel>
								<Input
									value={topic}
									onChange={(e) => setTopic(e.target.value)}
									placeholder={t('Masalan: Past Simple Tense, Algebra asoslari...')}
									disabled={isPending}
									className="h-10"
								/>
							</div>
							<div className="space-y-1.5">
								<FormLabel className="text-sm font-medium">{t('Soni')}</FormLabel>
								<Input
									type="number"
									value={count}
									onChange={(e) =>
										setCount(Math.max(1, Math.min(20, Number(e.target.value))))
									}
									min={1}
									max={20}
									disabled={isPending}
									className="h-10"
								/>
							</div>
						</div>

						{/* Question types */}
						<div className="space-y-2">
							<FormLabel className="text-sm font-medium">
								{t('Savol turlari')}
							</FormLabel>
							<div className="flex flex-wrap gap-2">
								{SUPPORTED_QUESTION_TYPES.map((type) => {
									const isSelected = selectedTypes.includes(type.value);
									return (
										<label
											key={type.value}
											className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm transition-all ${
												isSelected
													? 'border-primary bg-primary/5 text-primary shadow-sm shadow-primary/10'
													: 'border-input text-muted-foreground hover:border-primary/40 hover:text-foreground'
											}`}
										>
											<Checkbox
												checked={isSelected}
												onCheckedChange={() => toggleType(type.value)}
												disabled={isPending}
											/>
											<span className="text-base leading-none opacity-60">
												{type.icon}
											</span>
											{t(type.labelKey)}
										</label>
									);
								})}
							</div>
						</div>

						{/* Advanced options (collapsible) */}
						<Collapsible
							open={advancedOpen || !!hasAdvancedContent}
							onOpenChange={setAdvancedOpen}
						>
							<CollapsibleTrigger asChild>
								<button
									type="button"
									className="flex w-full items-center gap-2 rounded-lg border border-dashed px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
								>
									<FileText className="h-4 w-4" />
									<span>{t("Qo'shimcha sozlamalar")}</span>
									{hasAdvancedContent && (
										<Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px]">
											{[content.trim() && t('Kontekst'), selectedResourceId && t('Resurs')]
												.filter(Boolean)
												.join(', ')}
										</Badge>
									)}
									<ChevronDown
										className={`ml-auto h-4 w-4 transition-transform duration-200 ${
											advancedOpen || hasAdvancedContent ? 'rotate-180' : ''
										}`}
									/>
								</button>
							</CollapsibleTrigger>
							<CollapsibleContent>
								<div className="mt-3 space-y-4 rounded-lg border bg-muted/30 p-4">
									{/* Content textarea */}
									<div className="space-y-1.5">
										<FormLabel className="text-sm font-medium">
											{t("Qo'shimcha kontekst")}
										</FormLabel>
										<Textarea
											value={content}
											onChange={(e) => setContent(e.target.value)}
											placeholder={t(
												"Test mavzusi haqida qo'shimcha ma'lumot kiriting. Masalan: faqat regular verbs, yoki 5-bobdan...",
											)}
											disabled={isPending}
											rows={3}
											className="resize-none bg-background"
										/>
									</div>

									{/* Resource selector */}
									{resources.length > 0 && (
										<>
											<div className="space-y-1.5">
												<FormLabel className="flex items-center gap-1.5 text-sm font-medium">
													<BookOpen className="h-3.5 w-3.5" />
													{t('Resurs')}
												</FormLabel>
												<ReactSelect
													value={selectedResourceId || ''}
													onChange={(value) => {
														setSelectedResourceId((value as string) || null);
														if (!value) {
															setFromPage(undefined);
															setToPage(undefined);
														}
													}}
													options={resources.map((resource: any) => ({
														value: resource.id,
														label: resource.name,
													}))}
													isClearable
													isSearchable
													isDisabled={isPending}
													placeholder={t('Kitob yoki materialni tanlang')}
												/>
											</div>

											{selectedResourceId && (
												<>
													<div className="grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
														<div className="space-y-1.5">
															<FormLabel className="text-sm font-medium">
																{t('Boshlanish sahifasi')}
															</FormLabel>
															<Input
																type="number"
																value={fromPage ?? ''}
																onChange={(e) =>
																	setFromPage(
																		e.target.value ? Number(e.target.value) : undefined,
																	)
																}
																min={1}
																placeholder="1"
																disabled={isPending}
																className="bg-background"
															/>
														</div>
														<div className="space-y-1.5">
															<FormLabel className="text-sm font-medium">
																{t('Tugash sahifasi')}
															</FormLabel>
															<Input
																type="number"
																value={toPage ?? ''}
																onChange={(e) =>
																	setToPage(e.target.value ? Number(e.target.value) : undefined)
																}
																min={fromPage || 1}
																placeholder="10"
																disabled={isPending}
																className="bg-background"
															/>
														</div>
														{(() => {
															const selectedResource = resources.find(
																(r: any) => r.id === selectedResourceId,
															);
															const fileUrl = selectedResource?.file?.url;
															if (!fileUrl) return null;
															return (
																<Button
																	type="button"
																	variant="outline"
																	className="h-10 gap-2"
																	onClick={() => setPreviewOpen(true)}
																>
																	<Eye className="h-4 w-4" />
																	{t("Ko'rish")}
																</Button>
															);
														})()}
													</div>
												</>
											)}
										</>
									)}
								</div>
							</CollapsibleContent>
						</Collapsible>
					</div>
				)}

				{/* ─── GENERATING Step ─── */}
				{flowStep === 'GENERATING' && (
					<div className="overflow-hidden rounded-lg border bg-muted/20">
						{/* Animated gradient header */}
						<div className="relative overflow-hidden border-b bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 px-6 py-5">
							<div
								className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"
								style={{
									animation:
										status !== 'COMPLETED' && status !== 'FAILED'
											? 'shimmer 2s ease-in-out infinite'
											: 'none',
								}}
							/>
							<style>{`
								@keyframes shimmer {
									0%, 100% { transform: translateX(-100%); }
									50% { transform: translateX(100%); }
								}
							`}</style>
							<div className="relative flex items-center gap-3">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
									{status === 'COMPLETED' ? (
										<CheckCircle2 className="h-5 w-5 text-emerald-500" />
									) : status === 'FAILED' ? (
										<AlertCircle className="h-5 w-5 text-destructive" />
									) : (
										<Loader2 className="h-5 w-5 animate-spin text-primary" />
									)}
								</div>
								<div className="flex-1">
									<p className="font-semibold">{topic}</p>
									<p className="text-sm text-muted-foreground">
										{t(STATUS_MESSAGES[status || 'QUEUED'] || 'Jarayonda...')}
									</p>
								</div>
								{generatedQuestions.length > 0 && (
									<Badge variant="secondary" className="tabular-nums">
										{generatedQuestions.length}/{count}
									</Badge>
								)}
							</div>
						</div>

						<CardContent className="p-6">
							{/* Step indicators */}
							<div className="mb-5 flex items-center gap-1">
								{STATUS_STEPS.map((step, idx) => {
									const isActive = step.key === status;
									const isDone = currentStepIndex > idx || status === 'COMPLETED';
									return (
										<div
											key={step.key}
											className="flex flex-1 flex-col items-center gap-1.5"
										>
											<div
												className={`h-1.5 w-full rounded-full transition-all duration-500 ${
													isDone ? 'bg-emerald-500' : isActive ? 'bg-primary' : 'bg-muted'
												}`}
											/>
											<span
												className={`text-[10px] font-medium uppercase tracking-wider transition-colors ${
													isDone
														? 'text-emerald-600'
														: isActive
															? 'text-primary'
															: 'text-muted-foreground/50'
												}`}
											>
												{t(step.label)}
											</span>
										</div>
									);
								})}
							</div>

							{/* Progress bar */}
							<div className="space-y-2">
								<div className="flex items-center justify-between text-sm">
									<span className="flex items-center gap-2 text-muted-foreground">
										<Zap className="h-3.5 w-3.5" />
										{t('Jarayon')}
									</span>
									<span className="tabular-nums font-medium">{progress}%</span>
								</div>
								<Progress
									value={progress}
									className="h-2"
									indicatorClassName={
										status === 'COMPLETED'
											? 'bg-emerald-500'
											: status === 'FAILED'
												? 'bg-destructive'
												: undefined
									}
								/>
							</div>

							{/* Error */}
							{errorMessage && (
								<div className="mt-4 flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
									<AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
									<p className="text-sm text-destructive">{errorMessage}</p>
								</div>
							)}
						</CardContent>
					</div>
				)}
			</div>

			{/* ─── Fixed Footer ─── */}
			<div className="fixed bottom-0 left-0 right-0 z-10 border-t bg-background/95 backdrop-blur-sm">
				<div className="flex h-16 w-full items-center justify-end gap-3 px-6">
					{flowStep === 'INPUT' && (
						<Button
							type="button"
							onClick={handleStartGeneration}
							disabled={!canSearch}
							className="rounded-lg px-5"
						>
							{isStarting ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									{t('Boshlanmoqda...')}
								</>
							) : (
								<>
									<Sparkles className="mr-2 h-4 w-4" />
									{t('Savollarni yaratish')}
								</>
							)}
						</Button>
					)}

					{flowStep === 'GENERATING' && isGenerating && (
						<Button
							type="button"
							variant="outline"
							onClick={handleReset}
							className="rounded-lg shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					)}

					{flowStep === 'GENERATING' && !isGenerating && (
						<Button
							type="button"
							onClick={handleBackToInput}
							className="rounded-lg px-5"
						>
							{t('Orqaga')}
						</Button>
					)}
				</div>
			</div>

			{/* ─── Resource Preview Drawer ─── */}
			<Drawer open={previewOpen} onOpenChange={setPreviewOpen}>
				<DrawerContent className="h-[85vh]">
					<DrawerHeader className="flex items-center justify-between px-4">
						<DrawerTitle>
							{resources.find((r: any) => r.id === selectedResourceId)?.name ||
								t('Resurs')}
							{fromPage && toPage && (
								<span className="ml-2 text-sm font-normal text-muted-foreground">
									({fromPage}–{toPage} {t('bet')})
								</span>
							)}
						</DrawerTitle>
						<DrawerClose asChild>
							<Button variant="ghost" size="icon" className="h-8 w-8">
								<X className="h-4 w-4" />
							</Button>
						</DrawerClose>
					</DrawerHeader>
					<div className="flex-1 overflow-hidden px-4 pb-4">
						{previewOpen &&
							(() => {
								const fileUrl = resources.find((r: any) => r.id === selectedResourceId)
									?.file?.url;
								if (!fileUrl) return null;
								return (
									<React.Suspense
										fallback={
											<div className="flex h-full items-center justify-center">
												<Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
											</div>
										}
									>
										<LazyPdfViewer
											fileUrl={fileUrl}
											initialPage={fromPage || 1}
											containerClass="h-full"
										/>
									</React.Suspense>
								);
							})()}
					</div>
				</DrawerContent>
			</Drawer>
		</>
	);
}
