export type RestDayType = {
	id: string;
	description: string;
	from_date: Date;
	to_date: Date;
	branch_id: string[];
	is_effects_to_salary: boolean;
};
