import { useGroupNotesControllerGetGroupNotesByFilter } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import { Form, useFormConfirmationHandler } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { GroupNotesType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import GroupNotesDrawer from './_components/group-notes-drawer';
import { GroupNotesTable } from './_components/group-notes-table/group-notes-table';
import { GroupNotesHeader } from './_components/header';
import { groupNotesFormSchema, type GroupNotesFormSchemaType } from './schema';

const GroupNotesSection = () => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const fullLocationPathNameWithQueryParams = `${window.location.pathname}${window.location.search}`;
	const { id } = useParams<{ id: string }>();

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { page, take } = usePagination();

	const form = useForm<GroupNotesFormSchemaType>({
		resolver: zodResolver(groupNotesFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			note: '',
			redirect_to: fullLocationPathNameWithQueryParams,
		},
	});

	const queryOptions = {
		group_id: id!,
		page,
		take,
	};

	const { data, isLoading } = useGroupNotesControllerGetGroupNotesByFilter<
		APIResponse<GroupNotesType>
	>(queryOptions, {
		query: {
			enabled: !!id,
			queryKey: ['group-notes', queryOptions],
		},
	});

	const total = data?.meta?.total || 0;

	const { isDirty } = form.formState;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			form.reset();
			setActions({ isOpen: modalState, type: 'create' });
		},
	});

	return (
		<Form {...form}>
			<GroupNotesHeader setActions={setActions} total={total!} />
			<GroupNotesTable
				setActions={setActions}
				data={data?.data || []}
				isLoading={isLoading}
			/>
			<GroupNotesDrawer
				isOpen={actions?.isOpen}
				setActions={setActions}
				handleStateChange={handleStateChange}
			/>
		</Form>
	);
};

export default GroupNotesSection;
