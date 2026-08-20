import type { TCourse } from '../course';

export type TestsType = {
	branch_id: string;
	course_id: string;
	created_at: string;
	id: string;
	name: string;
	updated_at: string;
	course: TCourse;
	_count: {
		questions: number;
	};
};
