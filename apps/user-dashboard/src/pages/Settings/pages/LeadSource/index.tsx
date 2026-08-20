import { useLeadSourceControllerGetLeadSource } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { LeadSourceType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { KanbanSquareDashed } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import LeadSourceForm from './_components/lead-source-form';
import { LeadSourceHeader } from './_components/lead-source-header';
import { LeadSourceTable } from './_components/lead-source-table/lead-source-table';
import { leadSourceFormSchema, type leadSourceFormSchemaType } from './_schema';

const LeadSource = () => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);

	// States and stores
	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { userData } = useUserStore();

	const form = useForm<leadSourceFormSchemaType>({
		resolver: zodResolver(leadSourceFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			lead_section_id: '',
			name: '',
			show_lead_section: false,
		},
	});

	const {
		formState: { isDirty },
	} = form;

	const queryOptions = {
		branch_id: userData?.active_branch_id,
	};

	const { data, isLoading } = useLeadSourceControllerGetLeadSource<
		Array<LeadSourceType>
	>(
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				queryKey: ['lead-source', queryOptions],
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const totalLeadSource = data?.length;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setActions({ isOpen: modalState, type: 'create' });
			form.reset();
		},
	});

	return (
		<Form {...form}>
			<LeadSourceHeader setActions={setActions} total={totalLeadSource!} />
			<LeadSourceTable
				setActions={setActions}
				data={data || []}
				isLoading={isLoading}
			/>
			<Credenza open={actions?.isOpen} onOpenChange={handleStateChange}>
				<CredenzaContent className="px-0 pb-0 lg:w-3/12 w-full">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<KanbanSquareDashed className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t("Yangi mijoz manbasi qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<LeadSourceForm close={setActions} />
				</CredenzaContent>
			</Credenza>
		</Form>
	);
};

export default LeadSource;
