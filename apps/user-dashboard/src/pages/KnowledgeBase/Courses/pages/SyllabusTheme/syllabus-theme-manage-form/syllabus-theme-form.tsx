import { parseAsString, useQueryState } from 'nuqs';
import {
	type CreateThemeDto,
	handleApiError,
	type UpdateThemeDto,
	useCourseControllerFindOne,
	useSyllabusControllerCreateSyllabusTheme,
	useSyllabusControllerGetSingleSyllabusTheme,
	useSyllabusControllerUpdateSyllabusTheme,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	Checkbox,
	Form,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	Loader,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import type { TSyllabusThemeHomework } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import {
	ChevronDown,
	ChevronUp,
	ClipboardList,
	PlusIcon,
	Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useBeforeUnload, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCreateHomeworkPayload } from './_hooks/useCreateHomeworkPayload';
import { defaultThemeObj } from './constants';
import { FormSubmissionFooter } from './form-submission-footer';
import { syllabusSchema, type TSyllabusFormValuesSchema } from './schema';
import { SyllabusHomeworkList } from './syllabus-homework-list';
import { resetSyllabusThemeFields } from './utilities/reset-fields';
import { useSingleCourseStore } from '../../../store/single-course-store';

export const SyllabusThemeManageForm = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [id] = useQueryState('id', parseAsString);
	const [courseId] = useQueryState('course_id', parseAsString);
	const [syllabusThemeId] = useQueryState('syllabus-theme-id', parseAsString);
	const { course } = useSingleCourseStore();

	// The single-course store is cleared when CourseDetails unmounts, so on
	// this route (and after a refresh) it's usually empty. Fetch the course —
	// the backend includes its subject — so the VOCABULARY homework type stays
	// available for courses whose subject has a language_code.
	const resolvedCourseId = courseId || course?.id || '';
	const { data: fetchedCourse } = useCourseControllerFindOne<typeof course>(
		resolvedCourseId,
		{
			query: {
				enabled: !!resolvedCourseId && !course,
				queryKey: ['course', { id: resolvedCourseId }],
			},
		},
	);
	const hasVocabulary = !!(course ?? fetchedCourse)?.subject?.language_code;

	const postMutation = useSyllabusControllerCreateSyllabusTheme();
	const patchMutation = useSyllabusControllerUpdateSyllabusTheme();

	const { data: singleSyllabusTheme, isLoading } =
		useSyllabusControllerGetSingleSyllabusTheme<TSyllabusThemeHomework>(id!);

	const { createThemesPayload } = useCreateHomeworkPayload();

	const form = useForm<TSyllabusFormValuesSchema>({
		resolver: zodResolver(syllabusSchema(t)),
		mode: 'onChange',
		defaultValues: {
			themes: defaultThemeObj.themes,
		},
	});

	const {
		handleSubmit,
		control,
		watch,
		reset,
		setValue,
		formState: { isDirty, errors },
	} = form;

	const {
		fields: themeFields,
		append: appendTheme,
		remove: removeTheme,
		move: moveTheme,
	} = useFieldArray({
		control,
		name: 'themes',
	});

	const syllabusId = syllabusThemeId;

	useEffect(() => {
		if (id && singleSyllabusTheme) {
			resetSyllabusThemeFields(reset, singleSyllabusTheme);
		}
	}, [id, singleSyllabusTheme, reset]);

	const onSubmit = useCallback(
		(data: TSyllabusFormValuesSchema) => {
			if (id) {
				const updatePayload = createThemesPayload(data);
				const currentPayload = {
					name: updatePayload[0]?.name,
					order: singleSyllabusTheme?.order,
					with_homework: updatePayload[0]?.with_homework,
					id: singleSyllabusTheme?.id,
					syllabus_id: singleSyllabusTheme?.syllabus_id,
					homeworks: updatePayload[0]?.homeworks,
				};

				patchMutation.mutate(
					{ data: currentPayload as unknown as UpdateThemeDto, id },
					{
						onSuccess: () => {
							navigate(-1);
							toast.success(t("O'quv rejasi muvaffaqiyatli o'zgartirildi"));
						},
						onError: (err) => handleApiError(err),
					},
				);
			} else {
				if (!syllabusId) {
					toast.error(t("O'quv rejasi IDsi topilmadi"));
					return;
				}

				const createPayload = createThemesPayload(data);
				const currentPayload = {
					syllabus_id: syllabusId,
					themes: createPayload,
				};

				postMutation.mutate(
					{ data: currentPayload as unknown as CreateThemeDto },
					{
						onSuccess: () => {
							navigate(-1);
							toast.success(t('Muvaffaqiyatli yaratildi'));
						},
						onError: (error) => handleApiError(error),
					},
				);
			}
		},
		[
			id,
			singleSyllabusTheme,
			createThemesPayload,
			patchMutation,
			postMutation,
			syllabusId,
			navigate,
			t,
		],
	);

	const handleBeforeUnload = useCallback(
		(event: BeforeUnloadEvent) => {
			if (isDirty) {
				event.preventDefault();
				event.returnValue = t("Saqlanmagan o'zgarishlar mavjud");
			}
		},
		[isDirty, t],
	);

	useBeforeUnload(handleBeforeUnload);

	const defaultHomework = useMemo(
		() => ({
			type: HomeworkThemeCreationDto.TEXT,
			file_id: '',
			file_url: '',
			test_id: '',
			test_count: 0,
			test_duration: 0,
			description: '',
			deadline: new Date(),
			has_deadline: false,
			submission_type: HomeworkThemeCreationDto.TEXT,
		}),
		[],
	);

	const handleAppendTheme = useCallback(() => {
		appendTheme({
			name: '',
			with_homework: true,
			homeworks: [defaultHomework],
		});
	}, [appendTheme, defaultHomework]);

	if (isLoading) {
		return (
			<div className="z-[102] flex h-screen flex-col items-center justify-center">
				<Loader />
			</div>
		);
	}

	return (
		<div className="flex min-h-[calc(100vh-80px)] flex-col">
			<Form {...form}>
				<form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col">
					<div className="mx-auto w-full max-w-5xl flex-1 px-3 py-5 sm:px-4 sm:py-8">
						<div className="space-y-5">
							{themeFields.map((todo, index) => {
								const homeworkCount = watch(`themes.${index}.homeworks`).length;
								const hasHomework = watch(`themes.${index}.with_homework`);

								return (
									<div
										key={todo.id}
										className="group/card rounded-2xl border border-border/60 bg-background shadow-sm transition-all duration-300 hover:shadow-md hover:border-border"
									>
										{/* Theme Header */}
										<div className="flex items-center justify-between border-b border-border/40 px-4 py-3">
											<div className="flex items-center gap-3">
												<div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary/15 to-primary/5 text-primary ring-1 ring-primary/10">
													<span className="text-[11px] font-bold tabular-nums">
														{index + 1}
													</span>
												</div>
												{themeFields.length > 1 && (
													<div className="flex items-center gap-0.5">
														<Tooltip delayDuration={140}>
															<TooltipTrigger asChild>
																<Button
																	type="button"
																	variant="ghost"
																	size="icon"
																	disabled={index === 0}
																	onClick={() => moveTheme(index, index - 1)}
																	className="h-6 w-6 rounded-md text-muted-foreground/40 hover:text-foreground transition-colors"
																>
																	<ChevronUp className="h-3.5 w-3.5" />
																</Button>
															</TooltipTrigger>
															<TooltipContent>{t('Tepaga surish')}</TooltipContent>
														</Tooltip>
														<Tooltip delayDuration={140}>
															<TooltipTrigger asChild>
																<Button
																	type="button"
																	variant="ghost"
																	size="icon"
																	disabled={index === themeFields.length - 1}
																	onClick={() => moveTheme(index, index + 1)}
																	className="h-6 w-6 rounded-md text-muted-foreground/40 hover:text-foreground transition-colors"
																>
																	<ChevronDown className="h-3.5 w-3.5" />
																</Button>
															</TooltipTrigger>
															<TooltipContent>{t('Pastga surish')}</TooltipContent>
														</Tooltip>
													</div>
												)}
												<h2 className="font-medium text-sm tracking-tight">{t('Mavzu')}</h2>
											</div>
											<div className="flex items-center gap-0.5">
												{hasHomework && homeworkCount > 0 && (
													<Tooltip delayDuration={140}>
														<TooltipTrigger asChild>
															<Badge
																variant="outline"
																className="mr-1 gap-1 rounded-full border-primary/20 bg-primary/5 px-2 py-0.5 text-[10px] font-medium text-primary"
															>
																<ClipboardList className="h-2.5 w-2.5" />
																{homeworkCount}
															</Badge>
														</TooltipTrigger>
														<TooltipContent>{t('Uyga vazifalar soni')}</TooltipContent>
													</Tooltip>
												)}
												<Button
													disabled={themeFields.length === 1}
													onClick={() => removeTheme(index)}
													size="icon"
													variant="ghost"
													type="button"
													className="h-7 w-7 rounded-lg text-muted-foreground/40 hover:text-destructive hover:bg-destructive/8 opacity-0 group-hover/card:opacity-100 transition-all"
												>
													<Trash2 className="h-3.5 w-3.5" />
												</Button>
											</div>
										</div>

										{/* Theme Body */}
										<div className="flex flex-col gap-5 p-4 sm:p-5">
											<FormInput
												isRequired={true}
												label={t('Mavzu nomi')}
												placeholder={t('Mavzu nomini kiriting')}
												control={control}
												name={`themes.${index}.name`}
											/>

											<div className="flex items-center justify-between rounded-xl border border-dashed border-border/60 bg-muted/10 px-4 py-3 transition-all duration-200 hover:border-primary/25 hover:bg-primary/[0.03]">
												<FormField
													control={control}
													name={`themes.${index}.with_homework`}
													render={({ field }) => (
														<FormItem className="flex items-center gap-3 space-y-0">
															<FormControl>
																<Checkbox
																	id={`${index}.with_homework`}
																	checked={field.value}
																	onCheckedChange={(check) => {
																		if (check === false) {
																			setValue(`themes.${index}.homeworks`, []);
																		}
																		field.onChange(check);
																	}}
																	className="peer"
																/>
															</FormControl>
															<FormLabel
																className="cursor-pointer font-medium text-sm leading-none"
																htmlFor={`${index}.with_homework`}
															>
																{t('Uyga vazifa mavjud')}
															</FormLabel>
														</FormItem>
													)}
												/>
											</div>

											{errors?.themes?.[index]?.homeworks?.root && (
												<div className="flex items-center gap-2 rounded-xl border border-destructive/15 bg-destructive/5 px-3.5 py-2.5">
													<p className="text-destructive text-sm">
														{errors?.themes?.[index]?.homeworks?.root?.message}
													</p>
												</div>
											)}

											{hasHomework && (
												<SyllabusHomeworkList
													singleSyllabusTheme={singleSyllabusTheme!}
													themeIndex={index}
													courseId={courseId ?? undefined}
													hasVocabulary={hasVocabulary}
												/>
											)}
										</div>
									</div>
								);
							})}
						</div>
						{!id && (
							<Button
								onClick={handleAppendTheme}
								type="button"
								icon={<PlusIcon className="h-4 w-4" />}
								className="mt-5 w-full rounded-2xl border-2 border-dashed border-border/50 bg-transparent py-5 text-muted-foreground/60 hover:border-primary/40 hover:text-primary hover:bg-primary/[0.03] transition-all duration-300"
								variant="outline"
							>
								{t("Yangi mavzu qo'shish")}
							</Button>
						)}
					</div>
					<FormSubmissionFooter
						isPending={postMutation.isPending || patchMutation.isPending}
					/>
				</form>
			</Form>
		</div>
	);
};
