import type {
	ClientFeedbackPriority,
	ClientFeedbackStatus,
	ClientFeedbackType,
} from '../../generated/query-hooks-esm';

export type ClientFeedbackEntity = {
	id: string;
	worker_id: string;
	org_id: string | null;
	branch_id: string | null;
	submitter_phone: string | null;
	type: ClientFeedbackType;
	status: ClientFeedbackStatus;
	priority: ClientFeedbackPriority;
	title: string;
	description: string;
	attachment_urls: string[];
	admin_response: string | null;
	resolved_at: string | null;
	created_at: string;
	updated_at: string;
	// Response-time enrichment (admin endpoints only).
	submitter_name?: string | null;
	org_name?: string | null;
};
