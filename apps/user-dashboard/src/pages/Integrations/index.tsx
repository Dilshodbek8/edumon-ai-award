import {
	DynamicBreadcrumbs,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import AiActions from './ai-actions';
import { EskizModal } from './sms-integration';

export default function Integrations() {
	const [integrations_tab_content, setIntegrationsTabContent] = useQueryState(
		'integrations_tab_content',
		parseAsString,
	);

	const { t } = useTranslation();

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Integratsiyalar'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Wrapper>
				<Tabs
					activationMode="automatic"
					onValueChange={(currentValue) => {
						setIntegrationsTabContent(currentValue);
					}}
					value={integrations_tab_content ?? 'ai-actions'}
				>
					<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
						<TabsTrigger value="ai-actions">{t('AI Sozlamalari')}</TabsTrigger>
						<TabsTrigger value="sms-integrations">
							{t('SMS integratsiyalari')}
						</TabsTrigger>
						<TabsTrigger disabled={true} value="payment-type">
							{t("To'lov usullari")}
						</TabsTrigger>
					</TabsList>
					<TabsContent value="ai-actions">
						<AiActions />
					</TabsContent>
					<TabsContent value="sms-integrations">
						<EskizModal />
					</TabsContent>
					<TabsContent value="payment-type">
						<div className="px-4 py-2" />
					</TabsContent>
				</Tabs>
			</Wrapper>
		</>
	);
}
