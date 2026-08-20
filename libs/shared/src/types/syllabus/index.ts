import type { APIResponse } from '../result';
import type {
	HomeworkThemeCreationDto,
	SyllabusThemeEnum,
} from '@esm-front/shared/enum';

export type ISyllabusType = {
	id: string;
	name: string;
	type: SyllabusThemeEnum;
	course_id?: string;
	teacher_id?: string | null;
	can_be_shared: boolean;
	created_at?: string;
	updated_at?: string;
};

type SyllabusThemeHomeworkType = {
	type: HomeworkThemeCreationDto;
	description: string;
	file_id: string;
	file_url: string;
	test_id: string;
	test_count: number;
	test_duration: number;
	has_deadline: boolean;
	deadline: string;
};

export type SyllabusThemeType = {
	id: string;
	name: string;
	order: number;
	syllabus_id: string;
	with_homework: boolean;
	homeworks?: SyllabusThemeHomeworkType[];
};

export type ResultUseQuerySyllabusThemeType = APIResponse<SyllabusThemeType>;
