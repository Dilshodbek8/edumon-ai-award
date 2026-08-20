// Mirror of libs/shared/src/dto/salary-dto/index.ts on the backend. Replace
// these hand-typed mirrors after `pnpm run orval:generate` regenerates from
// Swagger.

export type SalaryComponentSource = 'WORKER' | 'GROUP_OVERRIDE';

export type SalaryGroupComponent = {
	group_id: string;
	group_name: string;
	amount: number;
	/** FIXED_PER_STUDENT_MONTHLY | PERCENTAGE_FROM_STUDENT | HOURLY_RATE | … */
	type: string;
	source: SalaryComponentSource;
};

export type SalaryWorkerComponent = {
	/** FIXED_SALARY retainer (zero unless worker is FIXED_SALARY). */
	fixed: number;
	/** HOURLY_RATE × attendance hours (zero unless BY_ATTENDANCE_HOURS). */
	attendance_hourly: number;
	total: number;
};

export type SalaryBreakdown = {
	worker_component: SalaryWorkerComponent;
	group_components: SalaryGroupComponent[];
	group_components_total: number;
	advances: number;
	bonuses: number;
	penalties: number;
	/** Sum of positive line items where `is_prediction=false`. */
	realized_amount: number;
	/** Sum of positive line items where `is_prediction=true`. */
	predicted_amount: number;
};

/**
 * Structured render-data the backend emits per line item. Discriminated by
 * `kind`. The frontend turns this into a localized string via i18n; never
 * render `description` (the legacy English fallback) directly.
 */
export type SalaryLineItemDescriptor =
	| {
			kind: 'BASE_SALARY_FIXED';
			rate: number;
			months: Array<{ period: string; days: number; daysInMonth: number }>;
	  }
	| { kind: 'PER_LESSON_HOURLY'; minutes: number; rate: number }
	| {
			kind: 'PER_STUDENT_MONTHLY';
			rate: number;
			period: string;
			lessonsInMonth: number;
	  }
	| {
			kind: 'REVENUE_SHARE';
			percentage: number;
			base: number;
			period: string;
			lessonsInMonth: number;
			hasDiscount: boolean;
	  }
	| { kind: 'HOURLY_ATTENDANCE'; hours: number; rate: number; date: string }
	| { kind: 'HOLIDAY_PAID'; hours: number; rate: number; date: string }
	| { kind: 'NORM_HOURS'; hours: number; rate: number; date: string }
	| { kind: 'ADVANCE_DEDUCTION'; date?: string }
	| { kind: 'MANUAL'; reason?: string };

export type SalaryPayrollLineItem = {
	type: string;
	source: string;
	staff_id: string;
	branch_id: string;
	group_id?: string;
	lesson_date?: string;
	attendance_date_id?: string;
	student_id?: string;
	transaction_id?: string;
	staff_attendance_id?: string;
	rate_snapshot: number;
	quantity: number;
	amount: number;
	student_count_snapshot?: number;
	duration_minutes_snapshot?: number;
	/** Structured render-data. Frontend localizes via i18n keyed off `kind`. */
	descriptor?: SalaryLineItemDescriptor;
	is_confirmed?: boolean;
	is_prediction?: boolean;
};

type SalaryCalculationStaffType = {
	id: string;
	first_name: string;
	last_name: string;
};

export type SalaryCalculationResult = {
	staff: SalaryCalculationStaffType;
	staff_id: string;
	gross_amount: number;
	advance_deducted: number;
	net_amount: number;
	calculation_hash: string;
	rules_snapshot: Record<string, unknown>;
	line_items: SalaryPayrollLineItem[];
	breakdown: SalaryBreakdown;
};
