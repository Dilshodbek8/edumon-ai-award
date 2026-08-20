import type { StudentStatusInGroup } from '@esm-front/shared';

type GeneralCountByStatType = {
	[key: string]: number;
};

export type GeneralStatCountObject = {
	readonly total_active_count: number;
	readonly count_by_status: GeneralCountByStatType;
};

export type GeneralStatResponseType = {
	readonly branch_count: string | GeneralStatCountObject;
	readonly groups_count: string | GeneralStatCountObject;
	readonly students_count: string | GeneralStatCountObject;
	readonly leads_count: string | GeneralStatCountObject;
	readonly course_count: string | GeneralStatCountObject;
};

type StatusStat = {
	status: string;
	count: number;
};

export type MonthlyStat = {
	month: number;
	stat: StatusStat[];
	status: string;
	count: number;
};

export type GeneralStatTypeStudentRes = {
	status_in_group: MonthlyStat[];
	financial_status_in_group: MonthlyStat[];
};

type GeneralStattTypeTransacitionRes = {
	amount: number;
	type: string;
};

export type GeneralStatTypeTransactionsRes = {
	month: number;
	stat: GeneralStattTypeTransacitionRes[];
};

export type GeneralStatTypeTopOutcomesRes = {
	category_name_en: string;
	category_name_ru: string;
	category_name_uz: string;
	total_outcome_amount: number;
	transaction_category_id: number;
};

export type GeneralStatTypeStudentStatByBranchesDto = {
	status_in_group: Array<{
		year: number;
		month: number;
		stat: Array<{
			count: number;
			status: StudentStatusInGroup;
		}>;
	}>;
};
