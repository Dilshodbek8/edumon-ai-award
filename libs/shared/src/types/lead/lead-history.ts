import type { LeadStatusEnum } from '@esm-front/shared/enum';
import type { StaffType, StaffWorkingOrganization } from '../employees/staff';
import type { LeadSourceType } from '../lead-source';
import type { SectionType } from './lead-section';

export type EntHistoryType = {
	id: string;
	lead_id: string;
	status: LeadStatusEnum;
	name: string;
	surname: string;
	phone_number: string;
	lead_source_id: string;
	lead_source: LeadSourceType;
	lead_section_id: string;
	content: null;
	gender: number;
	birth_day: null;
	telegram_username: string;
	email: string;
	course_id: null;
	manager_id: string;
	manager: StaffType;
	created_at: string;
	deleted_at: null;
	deleted_by: null;
	relations: string;
	lead_section: SectionType;
	isActive: boolean;
	updated_by: EntHistoryUpdatedBy;
};

type EntHistoryUpdatedBy = {
	id: string;
	last_name: string;
	first_name: string;
	user_working_organizations: StaffWorkingOrganization[] | null;
};
