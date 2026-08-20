import type { TPlanUsageType } from '../plan-usage-types';

export type OrgSubsUsageType = {
	created_at: string;
	id: string;
	period_end: string;
	period_start: string;
	plan_usage_type: TPlanUsageType;
	reset_date: string;
	status: string;
	subscription_id: string;
	updated_at: string;
	usage_type_id: string;
	used_amount: number;
};
