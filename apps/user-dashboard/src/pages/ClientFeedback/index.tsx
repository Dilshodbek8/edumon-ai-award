import {
	type ClientFeedbackType,
	useClientFeedbackControllerGetResource,
} from '@esm-front/shared';
import type { ClientFeedbackEntity } from '@esm-front/shared/types';
import { Wrapper } from '@esm-front/shared-ui';
import { useState } from 'react';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useNavigate } from 'react-router-dom';
import { FeedbackHeader } from './_components/feedback-header';
import { FeedbackList } from './_components/feedback-list';
import { TypeFilter } from './_components/type-filter';

export default function ClientFeedbackPage() {
	const navigate = useNavigate();
	const { userData } = useUserStore();
	const workerId = userData?.worker_id;
	const [typeFilter, setTypeFilter] = useState<ClientFeedbackType | 'ALL'>(
		'ALL',
	);

	const { data, isLoading } = useClientFeedbackControllerGetResource<{
		data: ClientFeedbackEntity[];
		meta: { total: number; page: number; last_page: number };
	}>(
		{
			worker_id: workerId ?? '',
			...(typeFilter !== 'ALL' && { type: typeFilter }),
		},
		{
			query: {
				queryKey: ['client-feedback', 'list', workerId, typeFilter],
				enabled: !!workerId,
			},
		},
	);

	const rows = data?.data ?? [];

	return (
		<Wrapper className="flex flex-col gap-4">
			<FeedbackHeader total={data?.meta?.total ?? rows.length} />

			<TypeFilter value={typeFilter} onChange={setTypeFilter} />

			<FeedbackList
				data={rows}
				isLoading={isLoading}
				onView={(id) => navigate(`/client-feedback/${id}`)}
				onEdit={(row) => navigate(`/client-feedback/${row.id}/edit`)}
				onNew={() => navigate('/client-feedback/create')}
			/>
		</Wrapper>
	);
}
