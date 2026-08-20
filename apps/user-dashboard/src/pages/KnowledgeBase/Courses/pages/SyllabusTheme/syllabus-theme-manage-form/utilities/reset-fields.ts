import type {
	SyllabusThemeHomework,
	TSyllabusThemeHomework,
} from '@esm-front/shared/types';
import type { UseFormReset } from 'react-hook-form';
import type { TSyllabusFormValuesSchema } from '../schema';

export function resetSyllabusThemeFields(
	reset: UseFormReset<TSyllabusFormValuesSchema>,
	singleSyllabusTheme: TSyllabusThemeHomework,
) {
	reset({
		themes: [
			{
				name: singleSyllabusTheme?.name,
				with_homework: singleSyllabusTheme?.with_homework ?? false,
				homeworks: resetHomeworkField(singleSyllabusTheme) || [],
			},
		],
	});
}
function resetHomeworkField(
	singleSyllabusTheme: TSyllabusThemeHomework,
): TSyllabusFormValuesSchema['themes'][0]['homeworks'] {
	if (singleSyllabusTheme?.with_homework) {
		const latestHomework: SyllabusThemeHomework[] =
			singleSyllabusTheme?.homeworks || [];
		return latestHomework.map((homework) => ({
			type: homework?.type,
			description: homework?.description,
			file_id:
				typeof homework.file_id === 'string'
					? homework.file_id
					: homework.file_id?.id,
			file_url: homework?.file_url ?? undefined,
			test_id: homework?.test_id ?? undefined,
			test_folder_id: homework?.test_folder_id ?? undefined,
			id: homework?.id,
			test_count: homework?.test_count ?? undefined,
			_max_test_count: homework?.test_count ?? undefined,
			test_duration: homework?.test_duration ?? undefined,
			// Default 100 so pre-existing homeworks (created before the field was
			// exposed) get a sensible score on their next save.
			max_score: homework?.max_score ?? 100,
			has_deadline: !!homework?.deadline,
			deadline: homework?.deadline ? new Date(homework.deadline) : undefined,
			submission_type: homework?.submission_type,
			vocabulary_card_ids:
				homework?.vocabulary_cards?.map((vc) => vc.vocabulary_card_id) || [],
			selected_deck_ids: [
				...new Set(
					homework?.vocabulary_cards
						?.map((vc) => vc.deck_id)
						.filter((id): id is string => Boolean(id)),
				),
			],
			// IELTS-specific fields
			ielts_test_scope: homework?.ielts_test_scope ?? undefined,
			selected_skills: homework?.selected_skills ?? [],
			selected_section_ids: homework?.selected_section_ids ?? [],
		}));
	}

	return [];
}
