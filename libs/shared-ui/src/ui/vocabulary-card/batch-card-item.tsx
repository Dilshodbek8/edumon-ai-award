import { Badge } from '../badge';
import { Button } from '../button';
import { Card, CardContent, CardHeader } from '../card';
import { FileUploader } from '../file-upload';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '../form';
import { FormInput } from '../form-helper-elements';
import { ReactSelect } from '../react-select';
import { WORD_TYPE_OPTIONS } from '../../constants/vocabulary-options';
import { Textarea } from '../textarea';
import type { BatchCardFormSchemaType } from '@esm-front/shared/schema';
import { handleApiError } from '@esm-front/shared';
import {
	useGenerateCardImage,
	useVocabularyContext,
} from '@esm-front/shared/hooks';
import {
	Database,
	Image,
	Languages,
	Loader2,
	Music,
	Plus,
	Sparkles,
	Trash2,
	X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

// Accepted file types
const AUDIO_ACCEPT = {
	'audio/*': ['.mp3', '.wav', '.m4a', '.ogg'],
};

const IMAGE_ACCEPT = {
	'image/*': ['.jpg', '.jpeg', '.png', '.webp'],
};

interface BatchCardItemProps {
	index: number;
	onRemove: () => void;
	canRemove: boolean;
	readOnly?: boolean;
}

export function BatchCardItem({
	index,
	onRemove,
	canRemove,
	readOnly,
}: BatchCardItemProps) {
	const { t } = useTranslation();
	const [showDefinitions, setShowDefinitions] = useState(false);
	const [showMedia, setShowMedia] = useState(false);

	const { control, watch, setValue } = useFormContext<BatchCardFormSchemaType>();
	const { userData, creatorType } = useVocabularyContext();
	const generateImageMutation = useGenerateCardImage();

	// Auto-expand definitions section if values exist
	const sourceDefValue = watch(`cards.${index}.source_definition`);
	const targetDefValue = watch(`cards.${index}.target_definition`);
	const hasDefinitions = !!(sourceDefValue || targetDefValue);
	useEffect(() => {
		if (hasDefinitions) setShowDefinitions(true);
	}, [hasDefinitions]);

	// Auto-expand media section if values exist
	const sourceAudioValue = watch(`cards.${index}.source_audio`);
	const targetAudioValue = watch(`cards.${index}.target_audio`);
	const imageValue = watch(`cards.${index}.image`);
	const hasMedia = !!(sourceAudioValue || targetAudioValue || imageValue);

	// AI image (re)generation — used when a generation job completed without an
	// image (e.g. the image step failed) or the user wants a different one.
	// The backend validates and charges org AI credits per image, except for
	// ADMINISTRATION creators, which are credit-exempt (org_id omitted — the
	// backend falls back to the platform admin org).
	const sourceTextValue = watch(`cards.${index}.source_text`);
	const targetTextValue = watch(`cards.${index}.target_text`);
	const isGeneratingImage = generateImageMutation.isPending;
	const isAdminCreator = creatorType === 'ADMINISTRATION';
	const canGenerateImage =
		!!sourceTextValue?.trim() &&
		!!targetTextValue?.trim() &&
		(isAdminCreator || !!userData?.active_org_id) &&
		!isGeneratingImage;

	const handleGenerateImage = async () => {
		if (!canGenerateImage) return;
		try {
			const result = await generateImageMutation.mutateAsync({
				...(isAdminCreator ? {} : { organization_id: userData.active_org_id }),
				creator_type: creatorType,
				source_text: sourceTextValue.trim(),
				target_text: targetTextValue.trim(),
				user_id: userData.id,
			});
			setValue(`cards.${index}.image`, result.image, {
				shouldDirty: true,
			});
			toast.success(t('Rasm yaratildi'));
		} catch (err) {
			handleApiError(err);
		}
	};
	useEffect(() => {
		if (hasMedia) setShowMedia(true);
	}, [hasMedia]);

	// Field array for paired examples
	const {
		fields: exampleFields,
		append: appendExample,
		remove: removeExample,
	} = useFieldArray({
		control,
		name: `cards.${index}.examples`,
	});

	const handleAddExample = () => {
		appendExample({ source_sentence: '', target_sentence: '' });
	};

	// Field array for target-language synonyms (alternative translations).
	// react-hook-form needs object fields for useFieldArray, so we address each
	// synonym string by its index in the array instead.
	const synonymsValue = watch(`cards.${index}.target_synonyms`) ?? [];
	const handleAddSynonym = () => {
		setValue(`cards.${index}.target_synonyms`, [...synonymsValue, ''], {
			shouldDirty: true,
		});
	};
	const handleRemoveSynonym = (synIndex: number) => {
		setValue(
			`cards.${index}.target_synonyms`,
			synonymsValue.filter((_, i) => i !== synIndex),
			{ shouldDirty: true },
		);
	};

	return (
		<Card className={readOnly ? 'opacity-80' : ''}>
			<CardHeader className="flex  flex-row items-center justify-between space-y-0 pb-4">
				<div className="flex items-center gap-2">
					<span className="text-sm font-medium text-muted-foreground">
						{t('Kartochka')} #{index + 1}
					</span>
					{readOnly && (
						<Badge
							variant="outline"
							className="gap-1 text-xs text-green-600 border-green-200 bg-green-50"
						>
							<Database className="h-3 w-3" />
							{t('Mavjud')}
						</Badge>
					)}
				</div>
				{canRemove && !readOnly && (
					<Button
						type="button"
						variant="ghost"
						size="icon"
						onClick={onRemove}
						className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
					>
						<Trash2 className="h-4 w-4" />
					</Button>
				)}
			</CardHeader>
			<CardContent className="space-y-4">
				{/* Main words row */}
				<div className="grid gap-4 md:grid-cols-2">
					<FormField
						control={control}
						name={`cards.${index}.source_text`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("Manba so'z")} *</FormLabel>
								<FormControl>
									<FormInput
										{...field}
										placeholder={t("So'zni kiriting")}
										disabled={readOnly}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name={`cards.${index}.target_text`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("Maqsad so'z")} *</FormLabel>
								<FormControl>
									<FormInput
										{...field}
										placeholder={t('Tarjimasini kiriting')}
										disabled={readOnly}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				{/* Pronunciation row */}
				<div className="grid gap-4 md:grid-cols-2">
					<FormField
						control={control}
						name={`cards.${index}.source_pronunciation`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Manba talaffuzi')}</FormLabel>
								<FormControl>
									<FormInput
										{...field}
										placeholder={t('Masalan: /ˈæp.əl/')}
										disabled={readOnly}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name={`cards.${index}.target_pronunciation`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Maqsad talaffuzi')}</FormLabel>
								<FormControl>
									<FormInput
										{...field}
										placeholder={t('Masalan: /olma/')}
										disabled={readOnly}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				{/* Word type */}
				<FormField
					control={control}
					name={`cards.${index}.word_type`}
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t("So'z turi")}</FormLabel>
							<FormControl>
								<ReactSelect
									value={field.value}
									onChange={field.onChange}
									options={WORD_TYPE_OPTIONS}
									placeholder={t("So'z turini tanlang")}
									isClearable
									isDisabled={readOnly}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				{/* Definitions section */}
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<FormLabel>{t("Ta'riflar")}</FormLabel>
						{!readOnly && !showDefinitions && (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => setShowDefinitions(true)}
								className="h-7 text-xs"
							>
								<Plus className="mr-1 h-3 w-3" />
								{t("Ta'rif qo'shish")}
							</Button>
						)}
						{!readOnly && showDefinitions && (
							<Button
								type="button"
								variant="ghost"
								size="icon"
								onClick={() => setShowDefinitions(false)}
								className="h-6 w-6 text-destructive hover:bg-destructive/10"
							>
								<X className="h-3 w-3" />
							</Button>
						)}
					</div>

					{!showDefinitions && !hasDefinitions && (
						<p className="text-sm text-muted-foreground">
							{t("Hali ta'rif qo'shilmagan")}
						</p>
					)}

					{(showDefinitions || (readOnly && hasDefinitions)) && (
						<div className="grid gap-2 rounded-md border p-3 md:grid-cols-2">
							<FormField
								control={control}
								name={`cards.${index}.source_definition`}
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-xs text-muted-foreground">
											{t("Manba ta'rifi")}
										</FormLabel>
										<FormControl>
											<Textarea
												{...field}
												placeholder={t("So'zning manba tilidagi ta'rifi")}
												className="resize-none"
												rows={2}
												disabled={readOnly}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={control}
								name={`cards.${index}.target_definition`}
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-xs text-muted-foreground">
											{t("Maqsad ta'rifi")}
										</FormLabel>
										<FormControl>
											<Textarea
												{...field}
												placeholder={t("So'zning maqsad tilidagi ta'rifi")}
												className="resize-none"
												rows={2}
												disabled={readOnly}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					)}
				</div>

				{/* Media section (audio + image) */}
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<FormLabel>{t('Media fayllar')}</FormLabel>
						{!readOnly && !showMedia && (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => setShowMedia(true)}
								className="h-7 text-xs"
							>
								<Plus className="mr-1 h-3 w-3" />
								{t("Media qo'shish")}
							</Button>
						)}
						{!readOnly && showMedia && (
							<Button
								type="button"
								variant="ghost"
								size="icon"
								onClick={() => setShowMedia(false)}
								className="h-6 w-6 text-destructive hover:bg-destructive/10"
							>
								<X className="h-3 w-3" />
							</Button>
						)}
					</div>

					{!showMedia && !hasMedia && (
						<p className="text-sm text-muted-foreground">
							{t("Hali media qo'shilmagan")}
						</p>
					)}

					{(showMedia || (readOnly && hasMedia)) && (
						<div className="grid gap-4 rounded-md border p-3 md:grid-cols-3">
							<FormField
								control={control}
								name={`cards.${index}.source_audio`}
								render={({ field }) => (
									<FormItem>
										<FormLabel className="flex items-center gap-2 text-xs text-muted-foreground">
											<Music className="h-3 w-3" />
											{t('Manba audio')}
										</FormLabel>
										<FormControl>
											<FileUploader
												accept={AUDIO_ACCEPT}
												acceptFilesPlaceholder="MP3, WAV, M4A (max 10MB)"
												maxSize={10 * 1024 * 1024}
												onValueChange={(file) => field.onChange(file || null)}
												file_identifier={
													typeof field.value === 'string'
														? field.value
														: field.value && !(field.value instanceof File)
															? field.value.id
															: undefined
												}
												uploadedFileInfo={
													typeof field.value === 'object' &&
													field.value &&
													!(field.value instanceof File)
														? field.value
														: undefined
												}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name={`cards.${index}.target_audio`}
								render={({ field }) => (
									<FormItem>
										<FormLabel className="flex items-center gap-2 text-xs text-muted-foreground">
											<Music className="h-3 w-3" />
											{t('Maqsad audio')}
										</FormLabel>
										<FormControl>
											<FileUploader
												accept={AUDIO_ACCEPT}
												acceptFilesPlaceholder="MP3, WAV, M4A (max 10MB)"
												maxSize={10 * 1024 * 1024}
												onValueChange={(file) => field.onChange(file || null)}
												file_identifier={
													typeof field.value === 'string'
														? field.value
														: field.value && !(field.value instanceof File)
															? field.value.id
															: undefined
												}
												uploadedFileInfo={
													typeof field.value === 'object' &&
													field.value &&
													!(field.value instanceof File)
														? field.value
														: undefined
												}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name={`cards.${index}.image`}
								render={({ field }) => (
									<FormItem>
										<div className="flex items-center justify-between">
											<FormLabel className="flex items-center gap-2 text-xs text-muted-foreground">
												<Image className="h-3 w-3" />
												{t('Rasm')}
											</FormLabel>
											{!readOnly && (
												<Button
													type="button"
													variant="ghost"
													size="sm"
													className="h-6 gap-1 px-2 text-xs"
													onClick={handleGenerateImage}
													disabled={!canGenerateImage}
													title={
														isAdminCreator
															? t('AI yordamida rasm yaratish')
															: t('AI yordamida rasm yaratish (kredit sarflanadi)')
													}
												>
													{isGeneratingImage ? (
														<Loader2 className="h-3 w-3 animate-spin" />
													) : (
														<Sparkles className="h-3 w-3" />
													)}
													{imageValue ? t('Qayta yaratish') : t('AI yaratish')}
												</Button>
											)}
										</div>
										<FormControl>
											<FileUploader
												accept={IMAGE_ACCEPT}
												acceptFilesPlaceholder="JPG, PNG, WEBP (max 2MB)"
												maxSize={2 * 1024 * 1024}
												onValueChange={(file) => field.onChange(file || null)}
												file_identifier={
													typeof field.value === 'string'
														? field.value
														: field.value && !(field.value instanceof File)
															? field.value.id
															: undefined
												}
												uploadedFileInfo={
													typeof field.value === 'object' &&
													field.value &&
													!(field.value instanceof File)
														? field.value
														: undefined
												}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					)}
				</div>

				{/* Target synonyms — alternative translations accepted as correct */}
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<FormLabel className="flex items-center gap-2">
							<Languages className="h-3.5 w-3.5 text-muted-foreground" />
							{t('Tarjima sinonimlari')}
						</FormLabel>
						{!readOnly && (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleAddSynonym}
								className="h-7 text-xs"
							>
								<Plus className="mr-1 h-3 w-3" />
								{t("Sinonim qo'shish")}
							</Button>
						)}
					</div>
					{synonymsValue.length === 0 ? (
						<p className="text-xs text-muted-foreground">
							{t("Bir so'zning bir nechta tarjimasi bo'lsa qo'shing")}
						</p>
					) : (
						<div className="space-y-2">
							{synonymsValue.map((_, synIndex) => (
								<div
									key={`${index}-synonym-${synIndex}`}
									className="flex items-center gap-2"
								>
									<FormField
										control={control}
										name={`cards.${index}.target_synonyms.${synIndex}`}
										render={({ field }) => (
											<FormItem className="flex-1">
												<FormControl>
													<FormInput
														{...field}
														placeholder={t('Tarjima sinonimi')}
														disabled={readOnly}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									{!readOnly && (
										<Button
											type="button"
											variant="ghost"
											size="icon"
											onClick={() => handleRemoveSynonym(synIndex)}
											className="h-8 w-8 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
										>
											<X className="h-4 w-4" />
										</Button>
									)}
								</div>
							))}
						</div>
					)}
				</div>

				{/* Example sentences section */}
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<FormLabel>{t('Misol jumlalar')}</FormLabel>
						{!readOnly && (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleAddExample}
								className="h-7 text-xs"
							>
								<Plus className="mr-1 h-3 w-3" />
								{t("Misol qo'shish")}
							</Button>
						)}
					</div>

					{exampleFields.length === 0 ? (
						<p className="text-sm text-muted-foreground">
							{t('Hali misol qoshilmagan')}
						</p>
					) : (
						<div className="space-y-3">
							{exampleFields.map((field, exIndex) => (
								<div
									key={field.id}
									className="grid gap-2 rounded-md border p-3 md:grid-cols-2"
								>
									{/* Source example */}
									<FormField
										control={control}
										name={`cards.${index}.examples.${exIndex}.source_sentence`}
										render={({ field: inputField }) => (
											<FormItem>
												<FormLabel className="text-xs text-muted-foreground">
													{t('Manba misol')} #{exIndex + 1}
												</FormLabel>
												<FormControl>
													<Textarea
														{...inputField}
														placeholder={t('Misol jumla kiriting')}
														className="resize-none"
														rows={2}
														disabled={readOnly}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									{/* Target example */}
									<FormField
										control={control}
										name={`cards.${index}.examples.${exIndex}.target_sentence`}
										render={({ field: inputField }) => (
											<FormItem>
												<div className="flex items-center justify-between">
													<FormLabel className="text-xs text-muted-foreground">
														{t('Maqsad misol')} #{exIndex + 1}
													</FormLabel>
													{!readOnly && (
														<Button
															type="button"
															variant="ghost"
															size="icon"
															onClick={() => removeExample(exIndex)}
															className="h-6 w-6 text-destructive hover:bg-destructive/10"
														>
															<X className="h-3 w-3" />
														</Button>
													)}
												</div>
												<FormControl>
													<Textarea
														{...inputField}
														placeholder={t('Tarjima misol kiriting')}
														className="resize-none"
														rows={2}
														disabled={readOnly}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
							))}
						</div>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
