import type { FormResponse } from '@esm-front/shared/types';

export function getFormSubmissionContent(form: FormResponse, id: string) {
	const Submissions = form?.form_submissions || [];
	const filteredSubmissions = Submissions.find(
		(submission) => submission.id === id,
	);

	const jsonContent = JSON.parse(filteredSubmissions?.content || '[]');

	return jsonContent;
}
