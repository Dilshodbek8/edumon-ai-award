import { useClientFeedbackControllerFindOne } from '@esm-front/shared';
import type { ClientFeedbackEntity } from '@esm-front/shared/types';
import { DynamicBreadcrumbs, Loader } from '@esm-front/shared-ui';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { FeedbackForm } from '../_components/feedback-form';

export default function ClientFeedbackEditPage() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();

	const { data, isLoading } =
		useClientFeedbackControllerFindOne<ClientFeedbackEntity>(
			id!,
			{ worker_id: userData?.worker_id ?? '' },
			{
				query: {
					enabled: !!id && !!userData?.worker_id,
					queryKey: ['client-feedback', 'one', id, userData?.worker_id],
				},
			},
		);

	return (
		<div className="flex flex-1 flex-col overflow-y-auto">
			<div className="p-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Fikr-mulohaza va bug hisobotlari'),
							link: '/client-feedback',
						},
						{
							title: t('Murojaatni tahrirlash'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>

			<div className="px-4 pb-4">
				{isLoading || !data ? (
					<div className="flex h-32 items-center justify-center">
						<Loader />
					</div>
				) : (
					<FeedbackForm
						mode="edit"
						initial={{
							id: data.id,
							type: data.type,
							title: data.title,
							description: data.description,
							attachment_urls: data.attachment_urls,
						}}
						onCancel={() => navigate('/client-feedback')}
					/>
				)}
			</div>
		</div>
	);
}
