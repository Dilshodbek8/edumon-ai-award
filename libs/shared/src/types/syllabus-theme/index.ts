import type { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import type { UploadedFileInfoProps } from '../file';

type HomeworkVocabularyCard = {
	id: string;
	homework_id: string;
	vocabulary_card_id: string;
	deck_id?: string;
};

export type SyllabusThemeHomework = {
	name: string;
	type: HomeworkThemeCreationDto;
	description?: string;
	file_id?: string | UploadedFileInfoProps;
	file_url?: string;
	test_id?: string;
	test_folder_id?: string;
	test_count?: number;
	test_duration?: number;
	max_score?: number;
	has_deadline: boolean;
	deadline: string;
	id?: string;
	file?: UploadedFileInfoProps;
	submission_type: HomeworkThemeCreationDto;
	vocabulary_cards?: HomeworkVocabularyCard[];
	// IELTS-specific fields
	ielts_test_scope?: 'FULL_TEST' | 'SELECTED_SKILLS' | 'SELECTED_SECTIONS';
	selected_skills?: ('LISTENING' | 'READING' | 'WRITING' | 'SPEAKING')[];
	selected_section_ids?: string[];
};

export type TSyllabusThemeHomework = {
	name: string;
	with_homework: boolean;
	id: string;
	syllabus_id: string;
	homeworks: SyllabusThemeHomework[];
	order?: number;
};
