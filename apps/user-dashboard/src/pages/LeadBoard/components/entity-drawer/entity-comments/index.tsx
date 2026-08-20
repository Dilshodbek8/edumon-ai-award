import { useLeadCommentsControllerGetLeadComments } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	Pagination,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { EntType, LeadCommentType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { KanbanSquareDashed } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import LeadCommentDataTable from './components/data-table/entity-data-table';
import LeadCommentsForm from './components/entity-comments-form';
import LeadCommentHeader from './components/entity-comments-header';
import {
	leadCommentFormSchema,
	type LeadCommentsFormSchemaType,
} from './schema';

const EntComments = ({ lead }: { lead: EntType }) => {
	const { t } = useTranslation();
	const [commentId, setCommentId] = useQueryState('id', parseAsString);
	const location = useLocation();
	const fullLocationPathNameWithQueryParams = `${location.pathname}${location.search}`;

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { page, take } = usePagination();

	const form = useForm<LeadCommentsFormSchemaType>({
		resolver: zodResolver(leadCommentFormSchema(t)),
		defaultValues: {
			text: '',
			board_id: undefined,
			list_id: undefined,
			task_members: undefined,
			deadline: undefined,
			redirect_to: fullLocationPathNameWithQueryParams,
			with_task: false,
		},
		mode: 'onChange',
	});

	const queryOptions = {
		lead_id: lead?.id,
		page,
		take,
	};

	const { data, isLoading } = useLeadCommentsControllerGetLeadComments<
		APIResponse<LeadCommentType>
	>(queryOptions, {
		query: {
			enabled: !!lead?.id,
			queryKey: ['lead-comments', queryOptions],
		},
	});

	const total = data?.meta?.total || 0;
	const { isDirty } = form.formState;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm({ modalState }) {
			if (!modalState) setCommentId(null);
			setActions({ isOpen: modalState, type: 'create' });
			form.reset();
		},
	});

	return (
		<div className="h-screen overflow-y-auto px-4">
			<Form {...form}>
				<LeadCommentHeader setActions={setActions} total={total!} />

				<div className="max-h-[calc(100vh-450px)] overflow-y-auto lg:max-h-full">
					<LeadCommentDataTable
						setActions={setActions}
						data={data?.data || []}
						isLoading={isLoading}
					/>
				</div>

				<Credenza
					open={actions?.isOpen}
					onOpenChange={(open) => handleStateChange(open)}
				>
					<CredenzaContent className="px-0 pb-0 w-full lg:max-w-2xl max-w-full">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<KanbanSquareDashed className="h-5 w-5" />
							</Button>
							<CredenzaTitle className="font-medium">
								{!commentId ? t("Mijozga eslatma qo'shish") : t('Eslatmani tahrirlash')}
							</CredenzaTitle>
						</CredenzaHeader>
						<LeadCommentsForm close={setActions} />
					</CredenzaContent>
				</Credenza>
			</Form>
			<Pagination total={total} />
		</div>
	);
};

export default EntComments;
