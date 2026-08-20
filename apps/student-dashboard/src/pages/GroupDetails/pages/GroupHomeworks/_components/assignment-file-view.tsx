import {
	type CreateStudentAnswerDto,
	handleApiError,
	useFileControllerDelete,
	useFileControllerUploadFile,
	useStudentHomeworkControllerCreateStudentHomeworkAnswer,
	useStudentHomeworkControllerUpdateStudentHomework,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	cn,
	FileUploader,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormMessage,
	LinkPreview,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import { handleBeforeUnload } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
	Award,
	CheckCircle2,
	CloudUpload,
	Link2,
	Paperclip,
	Save,
	X,
} from 'lucide-react';
import { type FC, useEffect } from 'react';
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

const ACCEPTED_FORMATS = ['PDF', 'DOC', 'DOCX', 'CSV', 'PNG', 'JPG'];

interface Props {
	readonly isDisabled: boolean;
}

const AssignmentFileTypeView: FC<Props> = ({ isDisabled }) => {
	const { t } = useTranslation();
	const { studentAnswers, studentHomework, homework, backUrl } =
		useStudentHomeworkStore();

	const form = useForm<IStudentAnswerSchemaType>({
		resolver: zodResolver(studentAnswerSchema(t)),
		mode: 'onChange',
	});

	const { studentData } = useStudentStore((state) => state);
	const params = useParams<{ homeworkId: string }>();
	const navigate = useNavigate();
	const postFileMutation = useFileControllerUploadFile();
	const deleteFileMutation = useFileControllerDelete();
	const postMutation = useStudentHomeworkControllerCreateStudentHomeworkAnswer();
	const { mutateAsync: updateStudentHomework } =
		useStudentHomeworkControllerUpdateStudentHomework();

	const {
		handleSubmit,
		control,
		formState: { isDirty, isValid },
		reset,
		setValue,
	} = form;

	useEffect(() => {
		if (homework?.type === HomeworkThemeCreationDto.FILE) {
			reset({
				type: HomeworkThemeCreationDto?.FILE,
			});
		}
	}, [homework]);

	useEffect(() => {
		if (studentAnswers?.length) {
			for (const answer of studentAnswers) {
				reset({
					file: answer?.answer_file_id,
					file_url: answer?.answer_file_url,
					type: HomeworkThemeCreationDto?.FILE,
					description: answer?.text_answer,
				});
			}
		}
	}, [studentAnswers]);

	const queryClient = useQueryClient();
	useBeforeUnload((event) => handleBeforeUnload(event, isDirty || isValid));

	// Form handler
	function handleOnSubmit(data: IStudentAnswerSchemaType) {
		if (data?.file instanceof File) {
			postFileMutation.mutate(
				{
					data: {
						org_id: studentData?.active_org_id!,
						file: data.file,
					},
				},
				{
					onSuccess: (res) => {
						const typedRes = res as unknown as UploadedFileInfoProps;
						handleSubmissionForm(typedRes?.id);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			handleSubmissionForm(data?.file as string);
		}

		function handleSubmissionForm(fileId: string) {
			// @ts-expect-error  missing the following properties from type 'CreateStudentAnswerDto': text_answer, test_question_id, test_answer_ids, answer_data,
			const payload: CreateStudentAnswerDto = {
				answer_file_id: fileId,
				answer_file_url: data?.file_url as string,
				student_homework_id: params?.homeworkId!,
				id: studentAnswers[0]?.id as string,
			};
			handleUpdate(payload, true);
		}
	}

	// Owns the whole delete flow (passed as removeUploadedFile so the uploader
	// does NOT delete the physical file first). We clear the answer's file
	// reference up front so the student can immediately upload a replacement,
	// then attempt the physical S3/DB delete best-effort. A dangling
	// answer_file_id (file already gone → catalog.file_not_found) must never
	// block the student from re-uploading.
	function handleRemoveAnswerFile(fileId?: string) {
		setValue('file', null);

		handleUpdate({
			student_homework_id: params?.homeworkId!,
			// Resetting file and URL
			// @ts-expect-error
			answer_file_id: null,
			answer_file_url: studentAnswers[0]?.answer_file_url,
			id: studentAnswers[0]?.id ? studentAnswers[0]?.id : undefined,
		});

		if (fileId) {
			deleteFileMutation.mutate(
				{ idOrPath: fileId },
				// Ignore failures (e.g. file already deleted) — the answer is
				// already detached above, so the student can proceed regardless.
				{ onError: () => undefined },
			);
		}
	}

	// markSubmitted distinguishes the real submit (saving an answer file) from
	// the file-delete path, which reuses this helper but must NOT flip the
	// homework to submitted. createStudentHomeworkAnswer never sets
	// has_submitted itself, so the submit path does it explicitly here.
	function handleUpdate(payload: CreateStudentAnswerDto, markSubmitted = false) {
		postMutation.mutate(
			{ data: payload },
			{
				onSuccess: async () => {
					if (markSubmitted) {
						// The answer file is already saved — that IS the submission.
						// Flipping has_submitted is a best-effort secondary call; a
						// failure here must NOT block navigation (don't `return`).
						try {
							await updateStudentHomework({
								data: { has_submitted: true },
								studentHomeworkId: params?.homeworkId!,
							});
						} catch (err) {
							handleApiError(err);
						}
					}
					queryClient.invalidateQueries({
						queryKey: ['student-homework-result'],
					});
					// Only the real submit returns to the themed group page; the
					// file-delete path (markSubmitted=false) stays put so the
					// student can upload a replacement.
					if (markSubmitted) {
						toast.success(t('Successfully submitted'));
						if (backUrl) navigate(backUrl);
						else navigate(-1);
					} else {
						toast.success(t('File deleted successfully'));
					}
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	const hasAssignmentAttachment = !!homework?.file_id || !!homework?.file_url;
	// has_submitted exists on the runtime payload but not on the store's
	// StudentHomeworkWithFullHomeworkDto type — narrow it locally.
	const isSubmitted = Boolean(
		(studentHomework as { has_submitted?: boolean } | undefined)?.has_submitted,
	);
	const isSaving = postMutation.isPending || postFileMutation.isPending;

	return (
		<HomeworkCanvas isDisabled={false}>
			<div className="relative flex flex-col gap-6 p-5 sm:p-8 md:p-10">
				<HomeworkBackButton />
				<HomeworkFeedback />
				<form
					onSubmit={handleSubmit(handleOnSubmit)}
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
									{t("Uy vazifasi fayl yoki havola shaklida bo'lishi mumkin.")}
								</p>
							</div>

							<div className="flex shrink-0 flex-wrap items-center gap-2">
								{isSubmitted && (
									<Badge className="gap-1.5 border-emerald-500/20 bg-emerald-500/10 font-medium text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400">
										<CheckCircle2 className="h-3.5 w-3.5" />
										{t('Topshirilgan')}
									</Badge>
								)}
								{!!homework?.max_score && (
									<Badge
										variant="outline"
										className="gap-1.5 border-primary/25 bg-primary/[0.06] font-medium text-primary"
									>
										<Award className="h-3.5 w-3.5" />
										{homework.max_score} {t('ball')}
									</Badge>
								)}
							</div>
						</div>

						{(homework?.description || hasAssignmentAttachment) && (
							<div className="mt-5 overflow-hidden rounded-2xl border border-border/70 bg-muted/30">
								<div className="border-border/60 border-l-2 border-l-primary/50 px-4 py-4 sm:px-5">
									{homework?.description && (
										<MinimalTiptapEditor
											readOnly
											organizationId={studentData?.active_org_id}
											hideToolbar
											className="border-none bg-transparent p-0 text-[0.95rem] leading-relaxed shadow-none outline-none"
											value={homework?.description!}
										/>
									)}

									{hasAssignmentAttachment && (
										<div
											className={cn(
												'space-y-2',
												homework?.description && 'mt-4 border-border/60 border-t pt-4',
											)}
										>
											<p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
												<Paperclip className="h-3 w-3" />
												{t('Biriktirilgan')}
											</p>
											{homework?.file_id && (
												<StudentHomeworkFilePreview homework={homework} />
											)}
											{homework?.file_url && (
												<LinkPreview url={homework?.file_url!}>
													<p className="break-all text-sm text-primary underline underline-offset-2">
														{homework?.file_url!}
													</p>
												</LinkPreview>
											)}
										</div>
									)}
								</div>
							</div>
						)}
					</section>

					{/* ───────────────────────  Zone 02 — Your submission  ─────────────────────── */}
					<Form {...form}>
						<section className="animate-in fade-in slide-in-from-bottom-3 fill-mode-backwards duration-700 [animation-delay:140ms]">
							<Eyebrow step="02" label={t('Javobingiz')} />
							<p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
								{t(
									'Uyga vazifa uchun javoblaringizni bu yerdan yuklang — fayl yoki havola, bittasi yetarli.',
								)}
							</p>

							<div className="mt-5 space-y-5">
								<FormField
									control={control}
									name="file"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormControl>
												<FileUploader
													className="rounded-2xl"
													disabled={isDisabled}
													accept={{
														'application/pdf': ['.pdf'],
														'text/csv': ['.csv'],
														'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
														'application/docs': ['.doc', '.docx'],
													}}
													uploadedFileInfo={
														studentAnswers[0]?.answer_file as
															| UploadedFileInfoProps
															| undefined
													}
													file_identifier={field?.value! as string}
													onValueChange={field.onChange}
													isDeletePermissionGranted={!isDisabled && !!field?.value}
													removeUploadedFile={handleRemoveAnswerFile}
													uploadTriggerElement={<UploadDropzone />}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								{/* file ── yoki ── havola */}
								<div className="flex items-center gap-3" aria-hidden>
									<span className="h-px flex-1 bg-border" />
									<span className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
										{t('yoki')}
									</span>
									<span className="h-px flex-1 bg-border" />
								</div>

								<div className="rounded-2xl border border-border/70 bg-muted/20 p-3 transition-colors focus-within:border-primary/50 focus-within:bg-background sm:p-4">
									<FormInput
										name="file_url"
										control={control}
										type="url"
										disabled={isDisabled}
										placeholder="https://"
										label={t('Fayl havolasi')}
										startIcon={<Link2 className="h-4 w-4 text-muted-foreground" />}
									/>
								</div>
							</div>
						</section>
					</Form>

					{/* Actions — hidden once locked (graded / time-up); the submitted
					    file/link above is then shown read-only. */}
					{!isDisabled && (
						<footer className="flex flex-col-reverse items-stretch gap-2.5 border-border/70 border-t pt-6 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
							<Button
								onClick={() => navigate(-1)}
								variant="ghost"
								type="reset"
								className="w-full gap-1.5 text-muted-foreground hover:text-foreground sm:w-auto"
							>
								<X className="h-4 w-4" />
								{t('Bekor qilish')}
							</Button>
							<Button
								loading={isSaving}
								type="submit"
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
};

/** Custom drop affordance rendered inside FileUploader's dropzone (handles click + drag). */
function UploadDropzone() {
	const { t } = useTranslation();
	return (
		<div className="group flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-border bg-muted/20 px-6 py-11 text-center transition-all duration-300 hover:border-primary/50 hover:bg-primary/[0.03]">
			<span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:bg-primary/15">
				<CloudUpload className="h-6 w-6" strokeWidth={1.75} />
			</span>
			<div className="space-y-1">
				<p
					style={{ fontFamily: DISPLAY_FONT }}
					className="text-lg font-medium text-foreground"
				>
					{t('Faylni shu yerga tashlang')}
				</p>
				<p className="text-sm text-muted-foreground">
					<span className="font-medium text-primary">
						{t('Yuklash uchun bosing')}
					</span>{' '}
					{t('yoki faylni sudrab keling')}
				</p>
			</div>
			<div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
				{ACCEPTED_FORMATS.map((ext) => (
					<span
						key={ext}
						className="rounded-md border border-border bg-background px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground"
					>
						{ext}
					</span>
				))}
			</div>
		</div>
	);
}

export default AssignmentFileTypeView;
