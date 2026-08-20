export * from './finance-stats';
export * from './general-stat-res-type';
export * from './dropout-statistics';

interface FunnelStage {
	stage: string;
	count: number;
	conversion_rate: number;
	drop_off: number;
	drop_off_rate: number;
}

interface FunnelSummary {
	total_leads: number;
	total_trial_enrollments: number;
	total_direct_enrollments: number;
	total_active_students: number;
	overall_conversion_rate: number;
}

export interface FunnelData {
	funnel_stages: FunnelStage[];
	summary: FunnelSummary;
}
