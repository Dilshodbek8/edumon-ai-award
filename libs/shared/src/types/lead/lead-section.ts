import type { EntType } from './lead-lead';

export type SectionType = {
	id: string;
	title: string;
	is_locked: boolean;
	lead_list_id: string;
	leads: EntType[];
	order: number;
	_count: {
		unassignedLeadCount: number;
		leads: number;
	};
};
