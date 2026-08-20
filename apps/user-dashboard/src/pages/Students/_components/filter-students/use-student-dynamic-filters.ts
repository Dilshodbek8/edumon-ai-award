import { create } from 'zustand';

export type StudentDynamicFieldFilter = {
	field_id: string;
	string_operator?:
		| 'contains'
		| 'not_contains'
		| 'equals'
		| 'not_equals'
		| 'starts_with'
		| 'ends_with';
	string_value?: string;
	number_operator?:
		| 'equals'
		| 'not_equals'
		| 'greater_than'
		| 'less_than'
		| 'between';
	number_value?: number;
	number_value_upper?: number;
	boolean_value?: boolean;
	date_value?: string;
	date_from?: string;
	date_to?: string;
	options?: string[];
};

interface StudentDynamicFiltersStore {
	filters: StudentDynamicFieldFilter[];
	setFilters: (filters: StudentDynamicFieldFilter[]) => void;
	clear: () => void;
}

export const useStudentDynamicFiltersStore = create<StudentDynamicFiltersStore>(
	(set) => ({
		filters: [],
		setFilters: (filters) => set({ filters }),
		clear: () => set({ filters: [] }),
	}),
);
