import { type FC, useEffect, useMemo, useState } from 'react';

import { Button } from '../button';
import { ReactSelect } from '../react-select';
import { TreeSelect } from '../tree-select';
import { buildHierarchyNodes } from '../../lib/build-hierarchy-nodes';
import {
	CEFR_LEVEL_OPTIONS,
	WORD_TYPE_OPTIONS,
} from '../../constants/vocabulary-options';
import { CredenzaClose, CredenzaFooter } from '../credenza';
import { FileUploader } from '../file-upload';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '../form';
import { FormInput } from '../form-helper-elements';
import { FullScreenLoader } from '../loader';
import { HintCoverInfo } from '../hint-cover';
import { Textarea } from '../textarea';

import { useFormContext } from 'react-hook-form';
import type { MultilingualCardFormSchemaType } from '@esm-front/shared/schema';

import { useCardSubmit } from '@esm-front/shared/hooks';
import {
	type DeckResponseDto,
	type LanguageResponseDto,
	useDeckControllerGetResource,
	useMultilingualCardControllerGetCardById,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import { Image, Layers, Music, Plus, X } from 'lucide-react';
import { useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useVocabularyContext } from './vocabulary-context';

// Accepted file types
const AUDIO_ACCEPT = {
	'audio/*': ['.mp3', '.wav', '.m4a', '.ogg'],
};

const IMAGE_ACCEPT = {
	'image/*': ['.jpg', '.jpeg', '.png', '.webp'],
};

interface CardFormProps {
	readonly setOpen: (open: boolean) => void;
	readonly languages: LanguageResponseDto[];
	readonly cardId: string;
	readonly setCardId: (id: string | null) => void;
}

export const CardForm: FC<CardFormProps> = ({
	setOpen,
	languages,
	cardId,
	setCardId,
}) => {
	const { t } = useTranslation();
	const { userData, creatorType: contextCreatorType } = useVocabularyContext();

	const form = useFormContext<MultilingualCardFormSchemaType>();
	const [showDefinitions, setShowDefinitions] = useState(false);
	const [showMedia, setShowMedia] = useState(false);

	const {
		handleSubmit,
		formState: { isDirty, isValid },
		control,
		reset,
		watch,
	} = form;

	// Auto-expand definitions section if values exist
	const sourceDefValue = watch('source_definition');
	const targetDefValue = watch('target_definition');
	const hasDefinitions = !!(sourceDefValue || targetDefValue);
	useEffect(() => {
		if (hasDefinitions) setShowDefinitions(true);
	}, [hasDefinitions]);

	// Auto-expand media section if values exist
	const sourceAudioValue = watch('source_audio');
	const targetAudioValue = watch('target_audio');
	const imageValue = watch('image');
	const hasMedia = !!(sourceAudioValue || targetAudioValue || imageValue);
	useEffect(() => {
		if (hasMedia) setShowMedia(true);
	}, [hasMedia]);

	const id = cardId || undefined;

	const checkIsDirty = !isDirty || !isValid;

	const {
		fields: exampleFields,
		append: appendExample,
		remove: removeExample,
	} = useFieldArray({
		control,
		name: 'examples',
	});

	// Target-language synonyms (plain strings, so managed via setValue rather
	// than useFieldArray). Added as sibling lexemes on the concept on save.
	const synonymsValue = watch('target_synonyms') ?? [];
	const handleAddSynonym = () =>
		form.setValue('target_synonyms', [...synonymsValue, ''], {
			shouldDirty: true,
		});
	const handleRemoveSynonym = (synIndex: number) =>
		form.setValue(
			'target_synonyms',
			synonymsValue.filter((_, i) => i !== synIndex),
			{ shouldDirty: true },
		);

	const languageOptions = languages.map((lang) => ({
		value: lang.code,
		label: `${lang.name_en} (${lang.code.toUpperCase()})`,
	}));

	// Fetch single card data if an ID is present (must be before other queries that depend on it)
	const { data: singleCard, isLoading } =
		useMultilingualCardControllerGetCardById(
			id as string,
			contextCreatorType === 'CLIENT'
				? { branch_id: userData?.active_branch_id }
				: undefined,
			{
				query: {
					enabled: !!id,
				},
			},
		);

	// Fetch decks based on context creatorType (CLIENT for user, ADMINISTRATION for admin)
	const { data: decks, isLoading: decksLoading } = useDeckControllerGetResource<
		APIResponse<DeckResponseDto>
	>(
		{
			org_id: userData?.active_org_id as string,
			branch_id: userData?.active_branch_id,
			creator_type: contextCreatorType || undefined,
			pageable: false,
		} as Parameters<typeof useDeckControllerGetResource>[0],
		{
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: [
					'/api/vocabulary-deck',
					userData?.active_org_id,
					userData?.active_branch_id,
					contextCreatorType,
					'all',
				],
			},
		},
	);

	// Decks are hierarchical (parent_deck_id), so present them as a tree: the
	// flat list showed a nested deck with no hint of which deck it sits under.
	const deckNodes = useMemo(
		() =>
			buildHierarchyNodes(decks?.data, {
				getParentId: (deck) => deck.parent_deck_id,
				getMeta: (deck) => {
					const count = (deck._count as { deck_cards?: number } | undefined)
						?.deck_cards;
					return count ? `${count} ${t('ta karta')}` : undefined;
				},
				icon: Layers,
			}),
		[decks, t],
	);

	// Form submission handler hook
	const { onSubmit, handleFileDelete, isPending, isDeletingFile } =
		useCardSubmit({
			setOpen,
			cardData: singleCard,
			cardId: id,
			setCardId,
		});

	// Handle card data population for editing
	useEffect(() => {
		if (singleCard && id) {
			const card = singleCard;
			// Map concept examples to paired format
			const conceptExamples =
				(card.source_lexeme as any)?.concept?.concept_examples || [];
			const examples = conceptExamples.map((ce: any) => {
				const srcText = ce.texts?.find(
					(t: any) => t.language_code === card.source_language_code,
				);
				const tgtText = ce.texts?.find(
					(t: any) => t.language_code === card.target_language_code,
				);
				return {
					source_sentence: srcText?.sentence || '',
					target_sentence: tgtText?.sentence || '',
				};
			});

			// Extract definitions from lexemes
			const srcDefs = (card.source_lexeme as any)?.definitions;
			const tgtDefs = (card.target_lexeme as any)?.definitions;

			// Target synonyms = other target-language lexemes on the concept,
			// minus the primary translation.
			const primaryTarget = (card.target_lexeme?.text || '').toLowerCase();
			const targetSynonyms = ((card.target_lexeme as any)?.concept?.lexemes || [])
				.filter(
					(l: any) =>
						l.language_code === card.target_language_code &&
						(l.text || '').toLowerCase() !== primaryTarget,
				)
				.map((l: any) => l.text);

			reset({
				source_language_code: card.source_language_code || '',
				target_language_code: card.target_language_code || '',
				source_text: card.source_lexeme?.text || '',
				target_text: card.target_lexeme?.text || '',
				source_pronunciation: card.source_lexeme?.pronunciation || '',
				target_pronunciation: card.target_lexeme?.pronunciation || '',
				word_type: card.source_lexeme?.word_type || '',
				cefr_level:
					card.cefr_level || card.source_lexeme?.concept?.cefr_level || undefined,
				source_definition: srcDefs?.[0]?.definition || '',
				target_definition: tgtDefs?.[0]?.definition || '',
				examples,
				target_synonyms: targetSynonyms,
				tags: card.tags || [],
				deck_id: card.deck_ids?.[0] || '',
				// File fields - pass file IDs as strings for existing files
				source_audio: card.source_lexeme?.audio_file_id || undefined,
				target_audio: card.target_lexeme?.audio_file_id || undefined,
				image: card.source_lexeme?.concept?.image_id || undefined,
			});
		} else {
			reset({
				source_language_code: '',
				target_language_code: '',
				source_text: '',
				target_text: '',
				source_pronunciation: '',
				target_pronunciation: '',
				word_type: '',
				cefr_level: undefined,
				source_definition: '',
				target_definition: '',
				examples: [],
				target_synonyms: [],
				tags: [],
				deck_id: '',
				source_audio: undefined,
				target_audio: undefined,
				image: undefined,
			});
		}
	}, [singleCard, id, reset]);

	return (
		<>
			{isLoading ? (
				<FullScreenLoader />
			) : (
				<form
					autoComplete="off"
					className="flex h-full max-h-[calc(100vh-120px)] flex-col"
					onSubmit={handleSubmit(onSubmit)}
				>
					<div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4">
						{/* Deck Selection */}
						<FormField
							control={control}
							name="deck_id"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel>{t("To'plam")}</FormLabel>
									<FormControl>
										<TreeSelect
											data={deckNodes}
											value={field.value || undefined}
											onChange={(value) => field.onChange(value ?? '')}
											placeholder={t("To'plamni tanlang")}
											disabled={decksLoading}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Language Selection */}
						<div className="grid grid-cols-2 gap-4 responsive-mobile:grid-cols-1">
							<FormField
								control={control}
								name="source_language_code"
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired className="flex items-center gap-1">
											{t('Manba tili')}
											<HintCoverInfo
												suggestText={t(
													"Manba tili - bu so'zning asl tili, masalan ingliz tilida so'z o'rganayotgan bo'lsangiz ingliz tilini tanlang",
												)}
											/>
										</FormLabel>
										<FormControl>
											<ReactSelect
												value={field.value}
												onChange={field.onChange}
												options={languageOptions}
												placeholder={t('Tilni tanlang')}
												isClearable
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name="target_language_code"
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired className="flex items-center gap-1">
											{t('Maqsad tili')}
											<HintCoverInfo
												suggestText={t(
													"Maqsad tili - bu so'zning tarjima qilinadigan tili, masalan o'zbek tilida tarjima ko'rmoqchi bo'lsangiz o'zbek tilini tanlang",
												)}
											/>
										</FormLabel>
										<FormControl>
											<ReactSelect
												value={field.value}
												onChange={field.onChange}
												options={languageOptions}
												placeholder={t('Tilni tanlang')}
												isClearable
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						{/* Main words row */}
						<div className="grid gap-4 md:grid-cols-2">
							<FormField
								control={control}
								name="source_text"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t("Manba so'z")} *</FormLabel>
										<FormControl>
											<FormInput {...field} placeholder={t("So'zni kiriting")} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name="target_text"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t("Maqsad so'z")} *</FormLabel>
										<FormControl>
											<FormInput {...field} placeholder={t('Tarjimasini kiriting')} />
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
								name="source_pronunciation"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t('Manba talaffuzi')}</FormLabel>
										<FormControl>
											<FormInput {...field} placeholder={t('Masalan: /ˈæp.əl/')} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name="target_pronunciation"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t('Maqsad talaffuzi')}</FormLabel>
										<FormControl>
											<FormInput {...field} placeholder={t('Masalan: /olma/')} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						{/* Word Type and CEFR Level */}
						<div className="grid grid-cols-2 gap-4 responsive-mobile:grid-cols-1">
							<FormField
								control={control}
								name="word_type"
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
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={control}
								name="cefr_level"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t('CEFR daraja')}</FormLabel>
										<FormControl>
											<ReactSelect
												value={field.value}
												onChange={field.onChange}
												options={CEFR_LEVEL_OPTIONS}
												placeholder={t('Darajani tanlang')}
												isClearable
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						{/* Definitions section */}
						<div className="space-y-3">
							<div className="flex items-center justify-between">
								<FormLabel>{t("Ta'riflar")}</FormLabel>
								{!showDefinitions && (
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
								{showDefinitions && (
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

							{(showDefinitions || hasDefinitions) && (
								<div className="grid gap-2 rounded-md border p-3 md:grid-cols-2">
									<FormField
										control={control}
										name="source_definition"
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
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={control}
										name="target_definition"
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
								{!showMedia && (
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
								{showMedia && (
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

							{(showMedia || hasMedia) && (
								<div className="grid gap-4 rounded-md border p-3 md:grid-cols-2">
									<FormField
										control={control}
										name="source_audio"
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
															typeof field.value === 'string' ? field.value : undefined
														}
														uploadedFileInfo={singleCard?.source_lexeme?.audio_file}
														removeUploadedFile={(fileId) =>
															fileId && handleFileDelete(fileId, 'source_audio')
														}
														disabled={isDeletingFile}
														isDeleting={isDeletingFile}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={control}
										name="target_audio"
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
															typeof field.value === 'string' ? field.value : undefined
														}
														uploadedFileInfo={singleCard?.target_lexeme?.audio_file}
														removeUploadedFile={(fileId) =>
															fileId && handleFileDelete(fileId, 'target_audio')
														}
														disabled={isDeletingFile}
														isDeleting={isDeletingFile}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={control}
										name="image"
										render={({ field }) => (
											<FormItem className="md:col-span-2">
												<FormLabel className="flex items-center gap-2 text-xs text-muted-foreground">
													<Image className="h-3 w-3" />
													{t('Rasm')}
												</FormLabel>
												<FormControl>
													<FileUploader
														accept={IMAGE_ACCEPT}
														acceptFilesPlaceholder="JPG, PNG, WEBP (max 2MB)"
														maxSize={2 * 1024 * 1024}
														onValueChange={(file) => field.onChange(file || null)}
														file_identifier={
															typeof field.value === 'string' ? field.value : undefined
														}
														uploadedFileInfo={singleCard?.source_lexeme?.concept?.image}
														removeUploadedFile={(fileId) =>
															fileId && handleFileDelete(fileId, 'image')
														}
														disabled={isDeletingFile}
														isDeleting={isDeletingFile}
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
								<FormLabel>{t('Tarjima sinonimlari')}</FormLabel>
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
							</div>
							{synonymsValue.length === 0 ? (
								<p className="text-xs text-muted-foreground">
									{t("Bir so'zning bir nechta tarjimasi bo'lsa qo'shing")}
								</p>
							) : (
								<div className="space-y-2">
									{synonymsValue.map((_, synIndex) => (
										<div key={`synonym-${synIndex}`} className="flex items-center gap-2">
											<FormField
												control={control}
												name={`target_synonyms.${synIndex}`}
												render={({ field }) => (
													<FormItem className="flex-1">
														<FormControl>
															<FormInput {...field} placeholder={t('Tarjima sinonimi')} />
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
											<Button
												type="button"
												variant="ghost"
												size="icon"
												onClick={() => handleRemoveSynonym(synIndex)}
												className="h-8 w-8 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
											>
												<X className="h-4 w-4" />
											</Button>
										</div>
									))}
								</div>
							)}
						</div>

						{/* Example sentences section */}
						<div className="space-y-3">
							<div className="flex items-center justify-between">
								<FormLabel>{t('Misol jumlalar')}</FormLabel>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() =>
										appendExample({ source_sentence: '', target_sentence: '' })
									}
									className="h-7 text-xs"
								>
									<Plus className="mr-1 h-3 w-3" />
									{t("Misol qo'shish")}
								</Button>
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
												name={`examples.${exIndex}.source_sentence`}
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
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>

											{/* Target example */}
											<FormField
												control={control}
												name={`examples.${exIndex}.target_sentence`}
												render={({ field: inputField }) => (
													<FormItem>
														<div className="flex items-center justify-between">
															<FormLabel className="text-xs text-muted-foreground">
																{t('Maqsad misol')} #{exIndex + 1}
															</FormLabel>
															<Button
																type="button"
																variant="ghost"
																size="icon"
																onClick={() => removeExample(exIndex)}
																className="h-6 w-6 text-destructive hover:bg-destructive/10"
															>
																<X className="h-3 w-3" />
															</Button>
														</div>
														<FormControl>
															<Textarea
																{...inputField}
																placeholder={t('Tarjima misol kiriting')}
																className="resize-none"
																rows={2}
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
					</div>

					<CredenzaFooter className="border-t pb-5 bg-background">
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
