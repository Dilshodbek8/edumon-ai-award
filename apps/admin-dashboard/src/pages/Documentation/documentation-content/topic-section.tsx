import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	Separator,
} from '@esm-front/shared-ui';
import { AlertCircle, FileText, Plus, Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type {
	Control,
	FieldErrors,
	UseFieldArrayReturn,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { DocsContentSchema } from './schema';

interface TopicSectionProps {
	control: Control<DocsContentSchema>;
	fields: UseFieldArrayReturn<DocsContentSchema, 'topics', 'id'>['fields'];
	append: UseFieldArrayReturn<DocsContentSchema, 'topics', 'id'>['append'];
	remove: UseFieldArrayReturn<DocsContentSchema, 'topics', 'id'>['remove'];
	errors?: FieldErrors<DocsContentSchema>;
	move: UseFieldArrayReturn<DocsContentSchema, 'topics', 'id'>['move'];
}

export default function TopicSection({
	control,
	fields,
	append,
	remove,
	move,
	errors,
}: TopicSectionProps) {
	const { t } = useTranslation();
	const topicsEndRef = useRef<HTMLDivElement>(null);
	const lastAddedIndexRef = useRef<number>(-1);

	useEffect(() => {
		if (fields.length > 0 && lastAddedIndexRef.current === fields.length - 1) {
			topicsEndRef.current?.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
			});
		}
	}, [fields.length]);

	const handleAddTopic = () => {
		const newIndex = fields.length;
		lastAddedIndexRef.current = newIndex;

		append({
			anchor_id: '',
			heading_uz: '',
			heading_ru: '',
			heading_en: '',
		});
	};

	return (
		<Card className="relative rounded-sm">
			<CardHeader className="sticky top-0 z-20 bg-card/95 backdrop-blur-sm border-b shadow-sm pb-4 rounded-md">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div className="space-y-1.5">
						<div className="flex items-center gap-2">
							<CardTitle className="text-lg flex items-center gap-2">
								{t('Topics & Anchors')}
							</CardTitle>
						</div>
						<CardDescription className="text-sm leading-relaxed">
							{t(
								'Create navigable sections with anchor links for your documentation. These will appear in the table of contents and enable smooth scrolling navigation.',
							)}
						</CardDescription>
					</div>
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={handleAddTopic}
						className="w-full sm:w-auto bg-transparent hover:bg-accent transition-colors duration-200"
					>
						<Plus className="mr-2 h-4 w-4" />
						{t('Add Topic')}
					</Button>
				</div>
			</CardHeader>

			<CardContent className="pt-6">
				{fields.length === 0 ? (
					<div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/25 p-12 text-center hover:border-muted-foreground/40 transition-colors duration-200">
						<FileText className="mb-4 h-16 w-16 text-muted-foreground/50" />
						<h3 className="mb-3 text-xl font-semibold">{t('No topics yet')}</h3>
						<p className="mb-6 text-muted-foreground max-w-md mx-auto leading-relaxed">
							{t(
								'Add topics to create a comprehensive table of contents for your documentation. Each topic becomes a navigable section.',
							)}
						</p>
						<Button
							type="button"
							variant="outline"
							size="lg"
							onClick={handleAddTopic}
							className="transition-all duration-200 hover:shadow-md"
						>
							<Plus className="mr-2 h-4 w-4" />
							{t('Add Your First Topic')}
						</Button>
					</div>
				) : (
					<div className="space-y-6">
						<div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border">
							<div className="flex items-center gap-4 text-sm text-muted-foreground">
								<span className="flex items-center gap-1">
									<span className="font-semibold text-foreground">{fields.length}</span>
									{t('topics')}
								</span>
								<span className="h-4 w-px bg-border" />
								<span>{t('Drag to reorder')}</span>
							</div>
						</div>

						<div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 -mr-2">
							{fields.map((field, index) => {
								const topicErrors = errors?.topics?.[index];
								const hasAnchorError = !!topicErrors?.anchor_id;
								const hasHeadingError =
									!!topicErrors?.heading_uz ||
									!!topicErrors?.heading_ru ||
									!!topicErrors?.heading_en;
								const hasAnyError = hasAnchorError || hasHeadingError;

								return (
									<Card
										key={field.id}
										className={`border-l-4 transition-all duration-200 hover:shadow-md ${
											hasAnyError
												? 'border-l-destructive bg-destructive/5'
												: 'border-l-primary bg-card'
										}`}
									>
										<CardHeader className="pb-4 bg-muted/30">
											<div className="flex items-start justify-between gap-4">
												<div className="flex items-center gap-3">
													<div
														className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
															hasAnyError
																? 'bg-destructive/10 text-destructive'
																: 'bg-primary/10 text-primary'
														}`}
													>
														{index + 1}
													</div>
													<div className="flex items-center gap-2">
														<CardTitle className="text-base">
															{t('Topic')} {index + 1}
														</CardTitle>
														{hasAnyError && (
															<AlertCircle className="h-4 w-4 text-destructive" />
														)}
													</div>
												</div>
												<div className="flex items-center gap-2">
													{index > 0 && (
														<Button
															type="button"
															variant="ghost"
															size="icon"
															className="h-8 w-8 text-muted-foreground hover:text-foreground"
															title={t('Move up')}
															onClick={() => move(index, index - 1)}
														>
															↑
														</Button>
													)}

													{index < fields.length - 1 && (
														<Button
															type="button"
															variant="ghost"
															size="icon"
															className="h-8 w-8 text-muted-foreground hover:text-foreground"
															title={t('Move down')}
															onClick={() => move(index, index + 1)}
														>
															↓
														</Button>
													)}
													<Button
														type="button"
														variant="ghost"
														size="icon"
														onClick={() => remove(index)}
														className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors"
														title={t('Remove topic')}
														disabled={fields.length === 1}
													>
														<Trash2 className="h-4 w-4" />
														<span className="sr-only">{t('Remove topic')}</span>
													</Button>
												</div>
											</div>
										</CardHeader>
										<CardContent className="space-y-4 pt-4">
											<FormField
												control={control}
												name={`topics.${index}.anchor_id`}
												render={({ field, fieldState }) => (
													<FormItem>
														<FormLabel className="flex items-center gap-2">
															{t('Anchor ID')}
															<span className="text-xs text-muted-foreground font-normal">
																({t('Required')})
															</span>
															{fieldState.error && (
																<AlertCircle className="h-3 w-3 text-destructive" />
															)}
														</FormLabel>
														<FormControl>
															<Input
																{...field}
																placeholder={t('e.g., getting-started')}
																className={`font-mono text-sm ${fieldState.error ? 'border-destructive' : ''}`}
															/>
														</FormControl>
														<div className="space-y-1">
															<FormMessage />
															<p className="text-xs text-muted-foreground">
																{t(
																	'Use lowercase letters, numbers, and hyphens only. This will be used in URLs.',
																)}
															</p>
														</div>
													</FormItem>
												)}
											/>

											<Separator className="my-4" />

											<div className="space-y-4">
												<p className="text-sm font-medium flex items-center gap-2">
													{t('Headings')}
													<span className="text-xs text-muted-foreground font-normal">
														({t('Multi-language')})
													</span>
													{hasHeadingError && (
														<AlertCircle className="h-3 w-3 text-destructive" />
													)}
												</p>
												<div className="grid gap-4 lg:grid-cols-3 md:grid-cols-2">
													<FormField
														control={control}
														name={`topics.${index}.heading_uz`}
														render={({ field, fieldState }) => (
															<FormItem>
																<FormLabel
																	isRequired
																	className="text-xs flex items-center gap-2"
																>
																	{t('Uzbek')}
																	{fieldState.error && (
																		<AlertCircle className="h-3 w-3 text-destructive" />
																	)}
																</FormLabel>
																<FormControl>
																	<Input
																		{...field}
																		placeholder={t('Heading in Uzbek')}
																		className={fieldState.error ? 'border-destructive' : ''}
																	/>
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>

													<FormField
														control={control}
														name={`topics.${index}.heading_ru`}
														render={({ field, fieldState }) => (
															<FormItem>
																<FormLabel
																	isRequired
																	className="text-xs flex items-center gap-2"
																>
																	{t('Russian')}
																	{fieldState.error && (
																		<AlertCircle className="h-3 w-3 text-destructive" />
																	)}
																</FormLabel>
																<FormControl>
																	<Input
																		{...field}
																		placeholder={t('Heading in Russian')}
																		className={fieldState.error ? 'border-destructive' : ''}
																	/>
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>

													<FormField
														control={control}
														name={`topics.${index}.heading_en`}
														render={({ field, fieldState }) => (
															<FormItem>
																<FormLabel
																	isRequired
																	className="text-xs flex items-center gap-2"
																>
																	{t('English')}
																	{fieldState.error && (
																		<AlertCircle className="h-3 w-3 text-destructive" />
																	)}
																</FormLabel>
																<FormControl>
																	<Input
																		{...field}
																		placeholder={t('Heading in English')}
																		className={fieldState.error ? 'border-destructive' : ''}
																	/>
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>
												</div>
											</div>
										</CardContent>
									</Card>
								);
							})}
							<div ref={topicsEndRef} />
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
