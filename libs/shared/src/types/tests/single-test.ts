import type { UploadedFileInfoProps } from '../file';

type SingleTestQuestionsTestVariants = {
	id: string;
	photo_id: UploadedFileInfoProps;
	is_correct: true;
	name: string;
	question_id: string;
};

type SingleTestQuestions = {
	id: string;
	photo_id: UploadedFileInfoProps;
	test_id: string;
	created_at: string;
	name: string;
	updated_at: string;
	test_variants: SingleTestQuestionsTestVariants[];
};

export type TestInstance = {
	id: string;
	branch_id: string;
	course_id: string;
	name: string;
	created_at: string;
	updated_at: string;
	questions: SingleTestQuestions[];
};
