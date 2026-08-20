import { DynamicBreadcrumbs, Wrapper } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { routePaths } from '../../routes/route-paths';
import { MessageSection } from './_components/message-section';

export default function MessagesPage() {
	const { t } = useTranslation();

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[{ title: t('Xabarlar'), link: routePaths?.messages }]}
				/>
			</div>
			<Wrapper className="shadow-xl p-4">
				<MessageSection />
			</Wrapper>
		</>
	);
}
