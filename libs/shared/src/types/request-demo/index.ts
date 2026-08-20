import type { ReqDemoOrgTypeEnum } from '@esm-front/shared/enum';
import type { TModerator } from '../moderators';

export type ResGetTimeSlots = {
	id: string;
	start_time: string;
	isBooked: boolean;
	moderator_id: string;
	createdAt: string;
	moderator: TModerator;
};

export type RequestDemoResponse = {
	id: string;
	created_at: string;
	first_name: string;
	last_name: string;
	org_name: string | null;
	number_of_students: string;
	phone: string;
	slot: ResGetTimeSlots;
	org_type: ReqDemoOrgTypeEnum;
};
