export type LeadSourceType = {
	id: string;
	branch_id: string;
	name: string;
	lead_section_id: string;
	standard_form?: {
		lead_section_id: string;
		shareURL: string | null;
	} | null;
	standard_form_id?: string;
};

export type LeadSections = {
	id: string;
	title: string;
	is_locked: boolean;
	lead_list_id: string;
	order: number;
};
