import { z } from 'zod';

import {
	HomeworkType,
	CreateHomeworkDtoIeltsTestScope,
	CreateHomeworkDtoSelectedSkillsItem,
} from '@esm-front/shared';
import type { TFunction } from 'i18next';

const homeworkSchema = (_t: TFunction) =>
	z.object({
		type: z
			.enum([
				HomeworkType.TEXT,
				HomeworkType.FILE,
				HomeworkType.TEST,
				HomeworkType.VOCABULARY,
			])
			.optional(),
		description: z.string().optional().nullable(),
		file_id: z
			.custom<File>((value) => value instanceof File)
			.or(z.string())
			.optional(),
		file_url: z.string().optional(),
		test_id: z.string().optional(),
		test_folder_id: z.string().optional(),
		test_count: z.number().optional(),
		_max_test_count: z.number().optional(),
		test_duration: z.number().optional(),
		max_score: z.number().optional(),
		id: z.string().optional(),
		has_deadline: z.boolean().optional(),
		deadline: z.date().optional(),
		submission_type: z
			.enum([
				HomeworkType.TEXT,
				HomeworkType.FILE,
				HomeworkType.TEST,
				HomeworkType.VOCABULARY,
			])
			.optional(),
		vocabulary_card_ids: z.array(z.string()).optional(),
		// IELTS-specific fields
		ielts_test_scope: z
			.enum([
				CreateHomeworkDtoIeltsTestScope.FULL_TEST,
				CreateHomeworkDtoIeltsTestScope.SELECTED_SKILLS,
				CreateHomeworkDtoIeltsTestScope.SELECTED_SECTIONS,
			])
			.optional(),
		selected_skills: z
			.array(
				z.enum([
					CreateHomeworkDtoSelectedSkillsItem.LISTENING,
					CreateHomeworkDtoSelectedSkillsItem.READING,
					CreateHomeworkDtoSelectedSkillsItem.WRITING,
					CreateHomeworkDtoSelectedSkillsItem.SPEAKING,
				]),
			)
			.optional(),
		selected_section_ids: z.array(z.string()).optional(),
	});

const themeSchema = (t: TFunction) =>
	z
		.object({
			name: z
				.string({ required_error: t('Majburiy maydon') })
				.min(2, { message: t('Min 2ta belgi') })
				.max(200, { message: t('Juda ham uzun nom') }),
			with_homework: z.boolean(),
			homeworks: z.array(
				z
					.object({
						type: z
							.enum([
								HomeworkType.TEXT,
								HomeworkType.FILE,
								HomeworkType.TEST,
								HomeworkType.VOCABULARY,
							])
							.optional(),
						description: z.string().optional().nullable(),
						file_id: z
							.custom<File>((value) => value instanceof File)
							.or(z.string())
							.optional(),
						file_url: z.string().optional(),
						test_id: z.string().optional(),
						test_folder_id: z.string().optional(),
						test_count: z.number().optional(),
						_max_test_count: z.number().optional(),
						test_duration: z.number().optional(),
						max_score: z.number().optional(),
						id: z.string().optional(),
						has_deadline: z.boolean().optional(),
						deadline: z.date().optional(),
						submission_type: z
							.enum([
								HomeworkType.TEXT,
								HomeworkType.FILE,
								HomeworkType.TEST,
								HomeworkType.VOCABULARY,
							])
							.optional(),
						vocabulary_card_ids: z.array(z.string()).optional(),
						selected_deck_ids: z.array(z.string()).optional(),
						// IELTS-specific fields
						ielts_test_scope: z
							.enum([
								CreateHomeworkDtoIeltsTestScope.FULL_TEST,
								CreateHomeworkDtoIeltsTestScope.SELECTED_SKILLS,
								CreateHomeworkDtoIeltsTestScope.SELECTED_SECTIONS,
							])
							.optional(),
						selected_skills: z
							.array(
								z.enum([
									CreateHomeworkDtoSelectedSkillsItem.LISTENING,
									CreateHomeworkDtoSelectedSkillsItem.READING,
									CreateHomeworkDtoSelectedSkillsItem.WRITING,
									CreateHomeworkDtoSelectedSkillsItem.SPEAKING,
								]),
							)
							.optional(),
						selected_section_ids: z.array(z.string()).optional(),
					})
					.superRefine((data, ctx) => {
						if (data.type === HomeworkType.TEXT) {
							if (!data.description) {
								ctx.addIssue({
									code: 'custom',
									message: t('Majburiy maydon'),
									path: ['description'],
								});
							}
						} else if (data.type === HomeworkType.FILE) {
							if (!data?.file_id && !data?.file_url) {
								ctx.addIssue({
									code: 'custom',
									message: t('Ushbu maydonlardan birini tanlang'),
									path: ['file', 'file_url'],
								});
							}
						} else if (data.type === HomeworkType.TEST) {
							if (!data.test_id) {
								ctx.addIssue({
									code: 'custom',
									message: t('Majburiy maydon'),
									path: ['test_id'],
								});
							} else if (!data.test_count) {
								ctx.addIssue({
									code: 'custom',
									message: t('Majburiy maydon'),
									path: ['test_count'],
								});
							} else if (!data.test_duration) {
								ctx.addIssue({
									code: 'custom',
									message: t('Majburiy maydon'),
									path: ['test_duration'],
								});
							}
						} else if (data.type === HomeworkType.VOCABULARY) {
							if (!data.vocabulary_card_ids || data.vocabulary_card_ids.length === 0) {
								ctx.addIssue({
									code: 'custom',
									message: t("Lug'at so'zlarini tanlang"),
									path: ['vocabulary_card_ids'],
								});
							}
						}
					}),
			),
		})
		.refine((data) => (data.with_homework ? data.homeworks.length > 0 : true), {
			message: t('At least 1 homework must be selected'),
			path: ['homeworks'],
			params: {
				type: 'custom',
			},
		});

export const syllabusSchema = (t: TFunction) =>
	z.object({
		themes: z
			.array(themeSchema(t))
			.nonempty({ message: t('At least 1 theme must be selected') }),
	});

export type TSyllabusFormValuesSchema = z.infer<
	ReturnType<typeof syllabusSchema>
>;

export type TThemeSchemaTypeWithHomework = z.infer<
	ReturnType<typeof themeSchema>
>;

export type THomeworkSchema = z.infer<ReturnType<typeof homeworkSchema>>;
