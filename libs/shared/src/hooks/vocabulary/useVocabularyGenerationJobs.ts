import { useQueryClient } from '@tanstack/react-query';
import {
	useAIFunctionControllerGetVocabularyGenerationJobs,
	useAIFunctionControllerDeleteVocabularyGenerationJob,
	getAIFunctionControllerGetVocabularyGenerationJobsQueryKey,
} from '@esm-front/shared';

interface UseVocabularyGenerationJobsOptions {
	branchId?: string;
	userId: string;
	creatorType?: string;
}

export function useVocabularyGenerationJobs({
	branchId,
	userId,
	creatorType,
}: UseVocabularyGenerationJobsOptions) {
	const queryClient = useQueryClient();

	const query = useAIFunctionControllerGetVocabularyGenerationJobs(
		{
			branch_id: branchId || '',
			user_id: userId,
		},
		{
			query: {
				enabled: creatorType === 'ADMINISTRATION' ? !!userId : !!branchId && !!userId,
				refetchOnWindowFocus: false,
			},
		},
	);

	// Delete job mutation using Orval-generated hook
	const deleteMutation = useAIFunctionControllerDeleteVocabularyGenerationJob({
		mutation: {
			onSuccess: () => {
				// Refetch jobs list after successful deletion
				queryClient.invalidateQueries({
					queryKey: getAIFunctionControllerGetVocabularyGenerationJobsQueryKey({
						branch_id: branchId || '',
						user_id: userId,
					}),
				});
			},
		},
	});

	const jobs = query.data || [];

	// Filter to only show active (in-progress) jobs
	const activeJobs = jobs.filter(
		(job) => job.status !== 'COMPLETED' && job.status !== 'FAILED',
	);

	// Filter to show completed jobs (for history)
	const completedJobs = jobs.filter(
		(job) => job.status === 'COMPLETED',
	);

	// Filter to show failed jobs (for retry)
	const failedJobs = jobs.filter(
		(job) => job.status === 'FAILED',
	);

	return {
		jobs,
		activeJobs,
		completedJobs,
		failedJobs,
		isLoading: query.isLoading,
		refetch: query.refetch,
		deleteJob: (jobId: string) =>
			deleteMutation.mutate({
				params: {
					job_id: jobId,
					branch_id: branchId || '',
					user_id: userId,
				},
			}),
		isDeletingJob: deleteMutation.isPending,
	};
}
