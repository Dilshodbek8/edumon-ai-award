import {
	useAIFunctionControllerGetTestGenerationJobs,
	useAIFunctionControllerDeleteTestGenerationJob,
	type AIFunctionControllerGetTestGenerationJobsParams,
} from '@esm-front/shared';
import { useMemo } from 'react';

interface UseTestGenerationJobsOptions {
	branchId: string;
	userId: string;
	/**
	 * ADMINISTRATION jobs are stored under the platform admin branch on the
	 * backend (branch_id fallback), so the list/delete queries must run with an
	 * empty branch_id and rely on the same backend fallback.
	 */
	creatorType?: string;
}

export function useTestGenerationJobs({
	branchId,
	userId,
	creatorType,
}: UseTestGenerationJobsOptions) {
	const params: AIFunctionControllerGetTestGenerationJobsParams = {
		branch_id: branchId,
		user_id: userId,
	};

	const { data, refetch } = useAIFunctionControllerGetTestGenerationJobs(
		params,
		{
			query: {
				enabled: !!userId && (creatorType === 'ADMINISTRATION' || !!branchId),
			},
		},
	);

	const jobs =
		(data as unknown as Array<{
			job_id: string;
			topic: string;
			count: number;
			question_types: string[];
			subject_id: string;
			status: string;
			progress: number;
			questions_count: number;
			created_at: string;
			updated_at: string;
		}>) || [];

	const activeJobs = useMemo(
		() =>
			jobs.filter((job) =>
				['QUEUED', 'VALIDATING_CREDITS', 'GENERATING_QUESTIONS'].includes(
					job.status,
				),
			),
		[jobs],
	);

	const completedJobs = useMemo(
		() => jobs.filter((job) => job.status === 'COMPLETED'),
		[jobs],
	);

	const deleteMutation = useAIFunctionControllerDeleteTestGenerationJob();

	const deleteJob = async (jobId: string) => {
		await deleteMutation.mutateAsync({
			params: { job_id: jobId, branch_id: branchId, user_id: userId },
		});
		refetch();
	};

	return {
		activeJobs,
		completedJobs,
		refetch,
		deleteJob,
		isDeletingJob: deleteMutation.isPending,
	};
}
