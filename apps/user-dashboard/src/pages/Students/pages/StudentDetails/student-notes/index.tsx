import { parseAsString, useQueryState } from 'nuqs';
import { useStudentNotesControllerGetStudentNotesByFilter } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	EmptyPlaceholder,
	Form,
	Pagination,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { StudentNotesType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { PencilRuler, StickyNote } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { StudentNotesForm } from './_components/student-notes-form';
import { StudentNotesHeader } from './_components/student-notes-header';
import { StudentNotesTable } from './_components/student-notes-table';
import { StudentNotesColumns } from './_components/student-notes-table/student-notes-columns';
import { type StudentNotesFormSchemaType, studentNotesSchema } from './_schema';

export default function StudentNotes() {
	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { take, page } = usePagination();
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const params = useParams<{ id: string }>();

	const queryParams = {
		student_id: params?.id!,
		branch_id: userData?.active_branch_id as string,
		page,
		take,
	};

	const { data: studentNotes, isLoading } =
		useStudentNotesControllerGetStudentNotesByFilter<
			APIResponse<StudentNotesType>
		>(queryParams, {
			query: {
				enabled: !!params?.id && !!userData?.active_branch_id,
				queryKey: ['api/students/notes', queryParams],
			},
		});

	const form = useForm<StudentNotesFormSchemaType>({
		resolver: zodResolver(studentNotesSchema(t)),
		mode: 'onChange',
	});

	const [, setId] = useQueryState('id', parseAsString);
	const { columns } = StudentNotesColumns({ setActions });

	const {
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setActions({ isOpen: modalState, type: 'create' });
			form.reset();
		},
	});

	const isEmpty = !isLoading && !studentNotes?.data?.length;

	return (
		<Form {...form}>
			<Credenza open={actions.isOpen} onOpenChange={handleStateChange}>
				<StudentNotesHeader
					setActions={setActions}
					total={studentNotes?.meta?.total as number}
				/>
				{isEmpty ? (
					<EmptyPlaceholder>
						<EmptyPlaceholder.Icon icon={<StickyNote className="h-8 w-8" />} />
						<EmptyPlaceholder.Title>
							{t("Izohlar ro'yhati mavjud emas")}
						</EmptyPlaceholder.Title>
						<EmptyPlaceholder.Description>
							{t('Siz hali hech qanday student note qoʻshmagansiz')}
						</EmptyPlaceholder.Description>
					</EmptyPlaceholder>
				) : (
					<StudentNotesTable
						columns={columns}
						data={studentNotes?.data!}
						isLoading={isLoading}
						setActions={setActions}
					/>
				)}
				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<PencilRuler className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t("Izoh qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<StudentNotesForm close={setActions} />
				</CredenzaContent>
			</Credenza>
			<Pagination total={studentNotes?.meta?.total as number} />
		</Form>
	);
}
