import type { TFunction } from 'i18next';
import { z } from 'zod';

// CEFR Level values (matching the CEFRLevel enum from services)
const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

// Re-export for use in batch form schema
export { CEFR_LEVELS };

// ============= Deck Schema =============
export const deckFormSchema = (
	t: TFunction,
	creatorType?: 'ADMINISTRATION' | 'CLIENT',
) =>
	z.object({
		name: z
			.string({ required_error: t("To'plam nomini kiriting") })
			.min(1, { message: t("To'plam nomi bo'sh bo'lmasligi kerak") })
			.max(255, { message: t("To'plam nomi 255 belgidan oshmasligi kerak") }),
		description: z
			.string()
			.max(1000, { message: t('Tavsif 1000 belgidan oshmasligi kerak') })
			.optional()
			.or(z.literal('')),
		course_id: z
			.string({ required_error: t('Kursni tanlang') })
			.min(1, { message: t('Kurs tanlanishi shart') })
			.optional()
			.or(z.literal('')),
		branches:
			creatorType === 'ADMINISTRATION'
				? z.array(z.string()).default([])
				: z
						.array(z.string(), { required_error: t('Filiallarni tanlang') })
						.min(1, { message: t('Kamida bitta filial tanlanishi shart') }),
		subject_id: z.string().optional().or(z.literal('')),
		parent_deck_id: z.string().optional().or(z.literal('')),
	});

export type DeckFormSchemaType = z.infer<ReturnType<typeof deckFormSchema>>;

// ============= Test Folder Schema =============
export const testFolderFormSchema = (t: TFunction) =>
	z.object({
		name: z
			.string({ required_error: t("To'plam nomini kiriting") })
			.min(1, { message: t("To'plam nomi bo'sh bo'lmasligi kerak") })
			.max(255, { message: t("To'plam nomi 255 belgidan oshmasligi kerak") }),
		description: z
			.string()
			.max(1000, { message: t('Tavsif 1000 belgidan oshmasligi kerak') })
			.optional()
			.or(z.literal('')),
		course_id: z
			.string({ required_error: t('Kursni tanlang') })
			.min(1, { message: t('Kurs tanlanishi shart') })
			.optional()
			.or(z.literal('')),
		branches: z
			.array(z.string(), { required_error: t('Filiallarni tanlang') })
			.min(1, { message: t('Kamida bitta filial tanlanishi shart') }),
		subject_id: z
			.string({ required_error: t('Fanni tanlang') })
			.min(1, { message: t('Fan tanlanishi shart') }),
		parent_folder_id: z.string().optional().or(z.literal('')),
	});

export type TestFolderFormSchemaType = z.infer<
	ReturnType<typeof testFolderFormSchema>
>;

// ============= Paired Example Schema =============
const pairedExampleSchema = (t: TFunction) =>
	z.object({
		source_sentence: z
			.string()
			.max(500, { message: t('Misol jumla 500 belgidan oshmasligi kerak') }),
		target_sentence: z
			.string()
			.max(500, { message: t('Misol jumla 500 belgidan oshmasligi kerak') }),
	});

// File schema - can be File object, string (file ID), null, or undefined
const fileSchema = z.union([
	z.instanceof(File),
	z.string(),
	z.null(),
	z.undefined(),
]);

// ============= Multilingual Card Schema =============
export const multilingualCardFormSchema = (t: TFunction) =>
	z.object({
		source_language_code: z
			.string({ required_error: t('Manba tilini tanlang') })
			.min(1, { message: t('Manba tilini tanlang') }),
		target_language_code: z
			.string({ required_error: t('Maqsad tilini tanlang') })
			.min(1, { message: t('Maqsad tilini tanlang') }),
		source_text: z
			.string({ required_error: t('Manba sozini kiriting') })
			.min(1, { message: t('Manba sozi bosh bolmasligi kerak') })
			.max(255, { message: t('Manba sozi 255 belgidan oshmasligi kerak') }),
		target_text: z
			.string({ required_error: t('Maqsad sozini kiriting') })
			.min(1, { message: t('Maqsad sozi bosh bolmasligi kerak') })
			.max(255, { message: t('Maqsad sozi 255 belgidan oshmasligi kerak') }),
		source_pronunciation: z
			.string()
			.max(255, { message: t('Talaffuz 255 belgidan oshmasligi kerak') })
			.optional()
			.or(z.literal('')),
		target_pronunciation: z
			.string()
			.max(255, { message: t('Talaffuz 255 belgidan oshmasligi kerak') })
			.optional()
			.or(z.literal('')),
		word_type: z.string().optional().or(z.literal('')),
		cefr_level: z.enum(CEFR_LEVELS).optional(),
		source_definition: z.string().max(1000).optional().or(z.literal('')),
		target_definition: z.string().max(1000).optional().or(z.literal('')),
		examples: z.array(pairedExampleSchema(t)).optional().default([]),
		target_synonyms: z
			.array(
				z.string().max(255, {
					message: t('Sinonim 255 belgidan oshmasligi kerak'),
				}),
			)
			.optional()
			.default([]),
		tags: z.array(z.string()).optional(),
		deck_id: z.string().optional().or(z.literal('')),
		// File upload fields
		source_audio: fileSchema.optional(),
		target_audio: fileSchema.optional(),
		image: fileSchema.optional(),
	});

export type MultilingualCardFormSchemaType = z.infer<
	ReturnType<typeof multilingualCardFormSchema>
>;

// ============= File Info Schema (for batch create) =============
const fileInfoSchema = z.object({
	id: z.string(),
	url: z.string().url(),
	original_name: z.string(),
	size: z.number(),
	mime_type: z.string().optional(),
});

// File schema for batch - includes file info objects from backend
const batchFileSchema = z.union([
	z.instanceof(File),
	z.string(),
	fileInfoSchema,
	z.null(),
	z.undefined(),
]);

// ============= Single Card Schema (batch create) =============
export const singleCardSchema = (t: TFunction) =>
	z.object({
		source_text: z
			.string()
			.min(1, { message: t('Manba sozini kiriting') })
			.max(255, { message: t('Manba sozi 255 belgidan oshmasligi kerak') }),
		target_text: z
			.string()
			.min(1, { message: t('Maqsad sozini kiriting') })
			.max(255, { message: t('Maqsad sozi 255 belgidan oshmasligi kerak') }),
		source_pronunciation: z
			.string()
			.max(255, { message: t('Talaffuz 255 belgidan oshmasligi kerak') })
			.optional()
			.or(z.literal('')),
		target_pronunciation: z
			.string()
			.max(255, { message: t('Talaffuz 255 belgidan oshmasligi kerak') })
			.optional()
			.or(z.literal('')),
		word_type: z.string().optional().or(z.literal('')),
		source_definition: z.string().max(1000).optional().or(z.literal('')),
		target_definition: z.string().max(1000).optional().or(z.literal('')),
		examples: z.array(pairedExampleSchema(t)).optional().default([]),
		target_synonyms: z
			.array(
				z.string().max(255, {
					message: t('Sinonim 255 belgidan oshmasligi kerak'),
				}),
			)
			.optional()
			.default([]),
		source_audio: batchFileSchema.optional(),
		target_audio: batchFileSchema.optional(),
		image: batchFileSchema.optional(),
		is_from_database: z.boolean().optional().default(false),
		match_type: z.enum(['FULL', 'PARTIAL', 'NONE']).optional(),
		concept_id: z.string().optional(),
		source_lexeme_id: z.string().optional(),
		target_lexeme_id: z.string().optional(),
		tags: z.array(z.string()).optional(),
		vocabulary_card_id: z.string().optional(),
	});

export type SingleCardSchemaType = z.infer<ReturnType<typeof singleCardSchema>>;

// ============= Batch Card Form Schema =============
export const batchCardFormSchema = (t: TFunction) =>
	z.object({
		deck_id: z
			.string({ required_error: t("To'plamni tanlang") })
			.min(1, { message: t("To'plam tanlanishi shart") }),
		source_language_code: z
			.string({ required_error: t('Manba tilini tanlang') })
			.min(1, { message: t('Manba tilini tanlang') }),
		target_language_code: z
			.string({ required_error: t('Maqsad tilini tanlang') })
			.min(1, { message: t('Maqsad tilini tanlang') }),
		cefr_level: z.enum(CEFR_LEVELS).optional(),
		cards: z
			.array(singleCardSchema(t))
			.min(1, { message: t('Kamida bitta kartochka qoshilishi kerak') }),
		// AI generation fields (optional)
		ai_topic: z.string().optional().default(''),
		ai_words: z.array(z.string()).optional().default([]),
		ai_count: z.coerce.number().min(1).max(20).optional(),
		ai_with_voice: z.boolean().optional().default(true),
		ai_with_image: z.boolean().optional().default(true),
		ai_with_definition: z.boolean().optional().default(true),
	});

export type BatchCardFormSchemaType = z.infer<
	ReturnType<typeof batchCardFormSchema>
>;
