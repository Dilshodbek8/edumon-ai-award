import type { GroupOfStudentEnum } from '../../enum/group-status';
import type { TCourse } from '../course';
import type { StaffType } from '../employees/staff';
import type { RoomType } from '../room';
import type { StudentClassDaysType } from '../student-dashboard';

enum GroupTeachingType {
	ONLINE = 'ONLINE',
	OFFLINE = 'OFFLINE',
}

export type GroupData = {
	id: string;
	name: string;
	status: GroupOfStudentEnum;
	branch_id: string;
	course_cost: number;
	teacher_id: string;
	course_id: string;
	syllabus_id: string;
	payment_type_id: number;
	room_id: string;
	started_at: string;
	completed_at: string;
	assistants: string[];
	class_days?: Array<StudentClassDaysType>;
	course: TCourse;
	teacher: StaffType;
	number_of_lessons_in_group?: number;
	room: RoomType;
	group_type: GroupTeachingType;
};

