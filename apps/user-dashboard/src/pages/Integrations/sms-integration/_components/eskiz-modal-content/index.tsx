import {
	Button,
	Dialog,
	DialogContentWithoutClose,
	DialogTitle,
	Form,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { SmsIntegration } from '@esm-front/shared/types';
import { hasTruthyValues } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageCircleCode } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { integrationsSchema, type integrationsSchemaType } from '../../schema';
import { IntegrationUpdate } from './eskiz-update-action';
import EskizModalViewAction from './eskiz-view-action';
import { IntegrationCreateAction } from './sms-integration-create-action';

interface Props {
	actions: PageActionsProps;
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
	data: SmsIntegration | undefined;
}

const EskizModalContent: FC<Props> = ({ setActions, actions, data }) => {
	const { t } = useTranslation();

	const form = useForm<integrationsSchemaType>({
		resolver: zodResolver(integrationsSchema(t)),
		mode: 'onChange',
		defaultValues: {
			email: '',
			password: '',
		},
	});

	const [active_integration_action_param, setActiveIntegrationAction] =
		useQueryState('active_integration_action', parseAsString);

	function checkDefaultValues(data: SmsIntegration | undefined) {
		return hasTruthyValues(data ? data : {});
	}

	const active_integration_action = active_integration_action_param
		? active_integration_action_param
		: checkDefaultValues(data)
			? 'view'
			: 'create';

	return (
		<Form {...form}>
			<Dialog
				open={actions?.isOpen}
				onOpenChange={(open) => setActions({ isOpen: open, type: 'create' })}
			>
				<DialogContentWithoutClose className="max-w-4xl overflow-x-hidden p-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<MessageCircleCode className="h-5 w-5" />
					</Button>
					<DialogTitle>
						{t(
							'Siz ushbu SMS integratsiyani shu yerdan yangilashingiz va oʻchirishingiz mumkin',
						)}
					</DialogTitle>
					<Tabs
						defaultValue={checkDefaultValues(data) ? 'view' : 'create'}
						value={active_integration_action}
						onValueChange={(value) => setActiveIntegrationAction(value)}
					>
						<TabsList>
							<TabsTrigger disabled={!!data} value="create">
								{t('Integratsiya yaratish')}
							</TabsTrigger>
							<TabsTrigger value="view" disabled={!data}>
								{t('Batafsil')}
							</TabsTrigger>
							<TabsTrigger
								disabled={!hasTruthyValues(data ? data : {})}
								value="update"
							>
								{t('Tahrirlash')}
							</TabsTrigger>
						</TabsList>
						<TabsContent value="create">
							<IntegrationCreateAction />
						</TabsContent>
						<TabsContent value="view">
							{data && <EskizModalViewAction data={data} />}
						</TabsContent>
						<TabsContent value="update">
							<IntegrationUpdate values={data as SmsIntegration} />
						</TabsContent>
					</Tabs>
				</DialogContentWithoutClose>
			</Dialog>
		</Form>
	);
};

export default EskizModalContent;
