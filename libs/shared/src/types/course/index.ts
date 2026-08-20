import type { CourseTypeEnum } from '@esm-front/shared/enum';
import type { UploadedFileInfoProps } from '../file';

export type TCourse = {
	id: string;
	branch_id: string;
	logo: UploadedFileInfoProps;
	course_type: CourseTypeEnum;
	code: string;
	lesson_duration: number;
	course_duration: number;
	cost: number;
	description: string;
	main_course_id: string;
	for_all_branches: boolean;
	created_at: string;
	updated_at: string;
	branches: string[];
	name: string;
	subject_id: string;
};
