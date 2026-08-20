import { parseAsString, useQueryState } from 'nuqs';
import {
	type CreateStudentNotesDto,
	handleApiError,
	useStudentNotesControllerCreateStudentNotes,
	useStudentNotesControllerUpdateStudentNotes,
} from '@esm-front/shared';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { StudentNotesFormSchemaType } from '../_schema';

interface UseCreateStudentNotesProps {
	close: Dispatch<SetStateAction<PageActionsProps>>;
}

export function useStudentNotesHandler({ close }: UseCreateStudentNotesProps) {
	// Store
	const { userData } = useUserStore();

	// Query
	const [noteId, setNoteId] = useQueryState('id', parseAsString);
	const { id } = useParams<{ id: string }>();
	const { reset } = useFormContext<StudentNotesFormSchemaType>();

	// Mutations
	const patchMutation = useStudentNotesControllerUpdateStudentNotes({
		mutation: {
			onSuccess: () => {
				toast.success(t('Student notes successfully updated'));
				reset();
				setNoteId(null);
				close({ isOpen: false, type: 'update' });
				queryClient.invalidateQueries({ queryKey: ['api/students/notes'] });
			},
			onError: (err) => handleApiError(err),
		},
	});
	const postMutation = useStudentNotesControllerCreateStudentNotes({
		mutation: {
			onSuccess: () => {
				toast.success(t('Student notes successfully created'));
				close({ isOpen: false, type: 'create' });
				reset();
				queryClient.invalidateQueries({ queryKey: ['api/students/notes'] });
			},
			onError: (err) => handleApiError(err),
		},
	});

	const { t } = useTranslation();
	const isPending = postMutation.isPending || patchMutation.isPending;

	// Handle Submit Function
	const handleOnSubmit = (values: StudentNotesFormSchemaType) => {
		// FIX: group_id is required  make it optional
		const payload: CreateStudentNotesDto = {
			...values,
			branch_id: userData?.active_branch_id as string,
			student_id: id!,
			created_by: userData?.worker_id as string,
		};

		if (noteId) {
			/** edit logic */
			patchMutation.mutate({ data: payload, id: noteId });
		} else {
			postMutation.mutate({ data: payload });
		}
	};

	return { handleOnSubmit, isPending };
}
