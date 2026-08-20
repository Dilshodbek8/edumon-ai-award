import {
	useStudentHomeworkControllerCreateStudentHomeworkAnswer,
	useStudentHomeworkControllerUpdateStudentHomework,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	cn,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	LinkPreview,
	MinimalTiptapEditor,
	useConfirm,
} from '@esm-front/shared-ui';
import { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import { handleBeforeUnload } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { Award, CheckCircle2, Paperclip, Save, X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useBeforeUnload, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStudentStore } from '../../../../../store/student-store';
import { type IStudentAnswerSchemaType, studentAnswerSchema } from '../schema';
import { useStudentHomeworkStore } from '../store/student-homework-store';
import { HomeworkBackButton, HomeworkFeedback } from './homework-chrome';
import { DISPLAY_FONT, Eyebrow, HomeworkCanvas } from './homework-canvas';
import StudentHomeworkFilePreview from './student-homework-file-preview';

interface Props {
	readonly isDisabled: boolean;
}

export function HomeworksTextView({ isDisabled }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { studentData } = useStudentStore();
	const {
		studentAnswers: actualAnswers,
		studentHomework,
		homework: actualHomework,
		backUrl,
	} = useStudentHomeworkStore();

	const postMutation = useStudentHomeworkControllerCreateStudentHomeworkAnswer();
	const { mutateAsync: updateStudentHomework } =
		useStudentHomeworkControllerUpdateStudentHomework();

	// FORM
	const form = useForm<IStudentAnswerSchemaType>({
		resolver: zodResolver(studentAnswerSchema(t)),
		mode: 'onChange',
		defaultValues: {
			description: actualAnswers[0]?.text_answer,
		},
	});

	const params = useParams<{ homeworkId: string }>();

	const {
		control,
		handleSubmit,
		reset,
		formState: { isDirty, isValid },
	} = form;

	// Effect
	useEffect(() => {
		if (actualHomework?.type === HomeworkThemeCreationDto.TEXT) {
			reset({
				type: HomeworkThemeCreationDto.TEXT,
			});
		}
	}, [actualHomework]);

	useEffect(() => {
		if (actualAnswers) {
			for (const answer of actualAnswers) {
				reset({
					description: answer?.text_answer,
					type: HomeworkThemeCreationDto.TEXT,
				});
			}
		}
	}, [actualAnswers]);

	const confirm = useConfirm();

	useBeforeUnload((event) => handleBeforeUnload(event, isDirty || isValid));

	// Handle Form Submit
	function onHandleSubmit(values: IStudentAnswerSchemaType) {
		postMutation.mutate(
			{
				// @ts-expect-error missing the following properties from type 'CreateStudentAnswerDto': test_question_id, test_answer_ids, answer_file_id, answer_file_url ... more
				data: {
					text_answer: values.description as string,
					student_homework_id: params?.homeworkId as string,
					id: actualAnswers[0]?.id as string as string,
				},
			},
			{
				onSuccess: async () => {
					// The answer is already saved here — that IS the submission. Flip
					// has_submitted so the teacher sees it and the result view unlocks.
					// This is best-effort: a failure of this SECONDARY call must NOT
					// block the student from leaving the page (don't `return` here, or
					// navigation silently never runs).
					try {
						await updateStudentHomework({
							data: { has_submitted: true },
							studentHomeworkId: params?.homeworkId as string,
						});
					} catch (err) {
						if (err instanceof AxiosError) {
							toast.error(err.response?.data?.message);
						}
					}
					toast.success(t('Javoblar muvaffaqiyatli yuborildi'));
					if (backUrl) navigate(backUrl);
					else navigate(-1);
				},
				onError: (res) => {
					if (res instanceof AxiosError) {
						toast.error(res.response?.data?.message);
					}
				},
			},
		);
	}

	function handleCancel() {
		if (isDirty || isValid) {
			confirm({
				title: t("Bu amal o'zgarishlarni bekor qiladi"),
				body: t("Saqlanmagan o'zgarishlarni o'chirmoqchimisiz?"),
				actionButton: t('Yopish'),
				cancelButton: t('Bekor qilish'),
			}).then(() => {
				reset();
				navigate(-1);
			});
		} else {
			navigate(-1);
		}
	}

	const hasAssignmentAttachment =
		!!actualHomework?.file_id || !!actualHomework?.file_url;
	// has_submitted exists on the runtime payload but not on the store's
	// StudentHomeworkWithFullHomeworkDto type — narrow it locally.
	const isSubmitted = Boolean(
		(studentHomework as { has_submitted?: boolean } | undefined)?.has_submitted,
	);
	const canSubmit = isDirty && isValid;

	return (
		<HomeworkCanvas isDisabled={false}>
			<div className="relative flex flex-col gap-6 p-5 sm:p-8 md:p-10">
				<HomeworkBackButton />
				<HomeworkFeedback />
				<form
					onSubmit={handleSubmit(onHandleSubmit)}
					className="flex flex-col gap-9"
				>
					{/* ───────────────────────  Zone 01 — The assignment  ─────────────────────── */}
					<section className="animate-in fade-in slide-in-from-bottom-3 fill-mode-backwards duration-700">
						<Eyebrow step="01" label={t('Topshiriq')} />

						<div className="mt-4 flex flex-wrap items-start justify-between gap-3">
							<div className="max-w-xl">
								<h1
									style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.02em' }}
									className="text-balance text-2xl font-medium leading-[1.05] text-foreground sm:text-[1.9rem]"
								>
									{t('Uyga vazifa')}
								</h1>
								<p className="mt-2 text-sm leading-relaxed text-muted-foreground">
									{t(
										"Ko'rsatmalarni diqqat bilan o'qib, javobingizni quyida kiritiling.",
									)}
								</p>
							</div>

							<div className="flex shrink-0 flex-wrap items-center gap-2">
								{isSubmitted && (
									<Badge className="gap-1.5 border-emerald-500/20 bg-emerald-500/10 font-medium text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400">
										<CheckCircle2 className="h-3.5 w-3.5" />
										{t('Topshirilgan')}
									</Badge>
								)}
								{!!actualHomework?.max_score && (
									<Badge
										variant="outline"
										className="gap-1.5 border-primary/25 bg-primary/[0.06] font-medium text-primary"
									>
										<Award className="h-3.5 w-3.5" />
										{actualHomework.max_score} {t('ball')}
									</Badge>
								)}
							</div>
						</div>

						{(actualHomework?.description || hasAssignmentAttachment) && (
							<div className="mt-5 overflow-hidden rounded-2xl border border-border/70 bg-muted/30">
								<div className="border-border/60 border-l-2 border-l-primary/50 px-4 py-4 sm:px-5">
									{actualHomework?.description && (
										<MinimalTiptapEditor
											readOnly
											organizationId={studentData?.active_org_id}
											hideToolbar
											className="border-none bg-transparent p-0 text-[0.95rem] leading-relaxed shadow-none outline-none"
											value={actualHomework?.description!}
										/>
									)}

									{hasAssignmentAttachment && (
										<div
											className={cn(
												'space-y-2',
												actualHomework?.description &&
													'mt-4 border-border/60 border-t pt-4',
											)}
										>
											<p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
												<Paperclip className="h-3 w-3" />
												{t('Biriktirilgan')}
											</p>
											{actualHomework?.file_id && (
												<StudentHomeworkFilePreview homework={actualHomework} />
											)}
											{actualHomework?.file_url && (
												<LinkPreview url={actualHomework?.file_url!}>
													<p className="break-all text-sm text-primary underline underline-offset-2">
														{actualHomework?.file_url!}
													</p>
												</LinkPreview>
											)}
										</div>
									)}
								</div>
							</div>
						)}
					</section>

					{/* ───────────────────────  Zone 02 — Your answer  ─────────────────────── */}
					<Form {...form}>
						<section className="animate-in fade-in slide-in-from-bottom-3 fill-mode-backwards duration-700 [animation-delay:140ms]">
							<Eyebrow step="02" label={t('Javobingiz')} />
							<p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
								{t('Javobgizni kiriting')}
							</p>

							<div className="mt-5">
								<FormField
									control={control}
									name="description"
									render={({ field }) => (
										<FormItem className="space-y-3">
											<FormControl>
												<div
													className={cn(
														'overflow-hidden rounded-2xl border border-border/70 bg-muted/10 transition-colors focus-within:border-primary/60 focus-within:bg-background hover:border-primary/40',
														form.formState.errors.description &&
															'border-destructive/60 focus-within:border-destructive',
													)}
												>
													<MinimalTiptapEditor
														{...field}
														className="h-full min-h-56 w-full border-none shadow-none"
														organizationId={studentData?.active_org_id}
														editorContentClassName="overflow-auto h-full flex grow"
														placeholder={t('Javobgizni kiriting')}
														editable={!isDisabled}
														readOnly={isDisabled}
														editorClassName="focus:outline-none px-5 py-4 h-full grow"
													/>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
						</section>
					</Form>

					{/* Actions — hidden once locked (graded / time-up); the answer above
					    is then shown read-only. */}
					{!isDisabled && (
						<footer className="flex flex-col-reverse items-stretch gap-2.5 border-border/70 border-t pt-6 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
							<Button
								variant="ghost"
								type="reset"
								onClick={handleCancel}
								className="w-full gap-1.5 text-muted-foreground hover:text-foreground sm:w-auto"
							>
								<X className="h-4 w-4" />
								{t('Bekor qilish')}
							</Button>
							<Button
								variant="default"
								type="submit"
								disabled={!canSubmit}
								aria-disabled={!canSubmit}
								loading={postMutation.isPending}
								className="group w-full gap-2 sm:w-auto"
							>
								<Save className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
								{t('Saqlash')}
							</Button>
						</footer>
					)}
				</form>
			</div>
		</HomeworkCanvas>
	);
}
