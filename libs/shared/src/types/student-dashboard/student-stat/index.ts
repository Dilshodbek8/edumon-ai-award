import type { RoomType } from '../../room';
import type { StudentOfGroup } from '../../student-details';

export type StudentClassDaysType = {
	id: string;
	start_time: string;
	end_time: string;
	day: string;
	created_at: string;
	updated_at: string;
	group_id: string;
};

type StudentStudyDaysGroup = StudentOfGroup & {
	class_days: StudentClassDaysType[];
};

export type StudentStudyDaysResult = {
	formatted_date: string;
	isStudentFreezed: boolean;
	cancellation_reason: null;
	room_id: string;
	group: StudentStudyDaysGroup;
	room: RoomType;
};
