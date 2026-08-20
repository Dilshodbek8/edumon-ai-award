import { HomeworkType } from '@esm-front/shared';
import type { THomeworkSchema, TSyllabusFormValuesSchema } from '../schema';

export const useCreateHomeworkPayload = () => {
	function createThemesPayload(values: TSyllabusFormValuesSchema) {
		const { themes } = values;

		return themes?.map((theme) => {
			const { homeworks } = theme;

			// Return if there are no homework's
			if (homeworks.length === 0 || !theme?.with_homework) {
				return {
					name: theme?.name,
					with_homework: false,
					homeworks: [],
				};
			}

			// Helper function to create homework payload
			const createHomeworkPayload = (homework: THomeworkSchema) => {
				const basePayload = {
					type: homework.type,
					id: homework.id,
					submission_type: homework.submission_type,
					max_score: homework.max_score,
				};

				if (homework.type === HomeworkType.TEXT) {
					return {
						...basePayload,
						description: homework?.description! as string,
					};
				}

				if (homework.type === HomeworkType.FILE) {
					return {
						...basePayload,
						file_url: homework?.file_url,
						file_id: homework?.file_id || undefined,
					};
				}

				if (homework.type === HomeworkType.TEST) {
					return {
						...basePayload,
						test_count: homework.test_count,
						test_id: homework.test_id,
						test_folder_id: homework.test_folder_id,
						test_duration: homework.test_duration,
						ielts_test_scope: homework.ielts_test_scope,
						selected_skills: homework.selected_skills,
						selected_section_ids: homework.selected_section_ids,
					};
				}

				if (homework.type === HomeworkType.VOCABULARY) {
					return {
						...basePayload,
						vocabulary_card_ids: homework.vocabulary_card_ids || [],
					};
				}
			};

			const payloadHomework = homeworks.map(createHomeworkPayload);

			return {
				name: theme?.name,
				with_homework: theme?.with_homework,
				homeworks: payloadHomework,
			};
		});
	}

	return { createThemesPayload };
};
