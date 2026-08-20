import type { SectionType } from './lead-section';

export type LeadColumnType = {
	id: string;
	title: string;
	order: number;
	branch_id: string;
	created_at: string;
	updated_at: string;
	lead_sections: SectionType[];
};
