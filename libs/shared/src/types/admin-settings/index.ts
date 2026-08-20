import type { WeekDaysEnum } from '@esm-front/shared/enum';

export type TAdminTrationSettings = {
	working_days: WeekDaysEnum[];
	work_start_time: string;
	work_end_time: string;
	booking_moderators: string[];
	created_at: string;
	updated_at: string;
	id: string;
};
