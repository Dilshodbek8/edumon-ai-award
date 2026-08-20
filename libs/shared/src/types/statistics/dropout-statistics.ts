import type { GroupData } from '../group';

interface EnrollmentSummary {
	total_trial_enrollments: number;
	total_direct_enrollments: number;
	total_enrollments: number;
	overall_trial_conversion_rate: number;
	total_conversions: number;
}

export interface GroupEnrollmentStatistics {
	group_info: GroupData;
	left_after_trial: number;
	left_active_course: number;
	total_dropouts: number;
	dropout_by_period: {
		[period: string]: {
			after_trial: number;
			active_course: number;
			total: number;
		};
	};
	trial_conversion_rate: number;
	dropout_timing: {
		within_first_week: number;
		within_first_month: number;
		after_first_month: number;
	};
	enrollment_stats: {
		total_enrollments: number;
		dropout_rate: number;
		trial_dropout_rate: number;
		active_dropout_rate: number;
	};
	total_enrollments: number;
	trial_enrollments: number;
	direct_enrollments: number;
	trial_to_active_conversions: number;
}

interface EnrollmentStatistics {
	summary: EnrollmentSummary;
	group_enrollment_statistics: GroupEnrollmentStatistics[];
}

interface DropoutSummary {
	total_left_after_trial: number;
	total_left_active_course: number;
	total_dropouts: number;
	overall_dropout_rate: number;
}

interface DropoutStatistics {
	summary: DropoutSummary;
	dropout_patterns: {
		timing_distribution: {
			within_first_week_percentage: number;
			within_first_month_percentage: number;
			after_first_month_percentage: number;
		};
	};
	group_dropout_statistics: GroupEnrollmentStatistics[];
}

export interface EnrollmentDropoutStatisticsDto {
	enrollment_statistics: EnrollmentStatistics;
	dropout_statistics: DropoutStatistics;
}
