import type { TFunction } from 'i18next';
import { z } from 'zod';

export const createDocsContentSchema = (t: TFunction) => {
	const topicSchema = z.object({
		anchor_id: z
			.string({
				invalid_type_error: t('Anchor ID must be a string.'),
			})
			.max(100, { message: t('Anchor ID cannot exceed 100 characters.') })
			.regex(/^[a-zA-Z0-9_-]+$/, {
				message: t(
					'Anchor ID may only contain letters, numbers, underscores, or hyphens.',
				),
			})
			.optional()
			.describe(
				'A unique identifier used for internal linking within the documentation.',
			),

		heading_uz: z
			.string({
				invalid_type_error: t('Uzbek heading must be a string.'),
			})
			.max(150, { message: t('Uzbek heading cannot exceed 150 characters.') })
			.optional()
			.describe('Section heading written in Uzbek.'),

		heading_ru: z
			.string({
				invalid_type_error: t('Russian heading must be a string.'),
			})

			.max(150, { message: t('Russian heading cannot exceed 150 characters.') })
			.optional()
			.describe('Section heading written in Russian.'),

		heading_en: z
			.string({
				invalid_type_error: t('English heading must be a string.'),
			})
			.max(150, { message: t('English heading cannot exceed 150 characters.') })
			.optional()
			.describe('Section heading written in English.'),
	});

	const docsContentSchema = z.object({
		menu_id: z
			.string({
				required_error: t('Menu ID is required.'),
				invalid_type_error: t('Menu ID must be a string.'),
			})
			.trim()
			.min(1, { message: t('Menu ID is required.') })
			.max(100, { message: t('Menu ID cannot exceed 100 characters.') })
			.describe(
				'The unique identifier of the documentation menu to which this content belongs.',
			),

		title_uz: z
			.string({
				required_error: t('Uzbek title is required.'),
				invalid_type_error: t('Uzbek title must be a string.'),
			})
			.trim()
			.min(1, { message: t('Uzbek title is required.') })
			.max(200, { message: t('Uzbek title cannot exceed 200 characters.') })
			.describe('The primary title of the document in Uzbek.'),

		title_ru: z
			.string({
				required_error: t('Russian title is required.'),
				invalid_type_error: t('Russian title must be a string.'),
			})
			.trim()
			.min(1, { message: t('Russian title is required.') })
			.max(200, { message: t('Russian title cannot exceed 200 characters.') })
			.describe('The primary title of the document in Russian.'),

		title_en: z
			.string({
				required_error: t('English title is required.'),
				invalid_type_error: t('English title must be a string.'),
			})
			.trim()
			.min(1, { message: t('English title is required.') })
			.max(200, { message: t('English title cannot exceed 200 characters.') })
			.describe('The primary title of the document in English.'),

		content_uz: z
			.string({
				required_error: t('Uzbek content is required.'),
				invalid_type_error: t('Uzbek content must be a string.'),
			})
			.trim()
			.min(1, { message: t('Uzbek content is required.') })
			.max(500000, {
				message: t('Uzbek content cannot exceed 500000 characters.'),
			})
			.describe('Full documentation content written in Uzbek.'),

		content_ru: z
			.string({
				required_error: t('Russian content is required.'),
				invalid_type_error: t('Russian content must be a string.'),
			})
			.trim()
			.min(1, { message: t('Russian content is required.') })
			.max(500000, {
				message: t('Russian content cannot exceed 500000 characters.'),
			})
			.describe('Full documentation content written in Russian.'),

		content_en: z
			.string({
				required_error: t('English content is required.'),
				invalid_type_error: t('English content must be a string.'),
			})
			.trim()
			.min(1, { message: t('English content is required.') })
			.max(500000, {
				message: t('English content cannot exceed 500000 characters.'),
			})
			.describe('Full documentation content written in English.'),

		topics: z
			.array(topicSchema, {
				invalid_type_error: t('Topics must be an array of topic objects.'),
			})
			.default([])
			.optional()
			.describe(
				'List of topic sections related to this documentation entry, including localized headings.',
			),
	});

	return docsContentSchema;
};

export type DocsContentSchema = z.infer<
	ReturnType<typeof createDocsContentSchema>
>;

export const docsContentRefinerSchema = () => {
	return z.object({
		menu_id: z.string(),
	});
};

export type DocsContentRefinerSchema = z.infer<
	ReturnType<typeof docsContentRefinerSchema>
>;
