import { parseAsString, useQueryState } from 'nuqs';
import { useStudentNotificationsControllerGetStudentNotificationsByFilter } from '@esm-front/shared';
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
import type { StudentNotifications as TStudentNotifications } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { Bell, PencilRuler } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { StudentNotificationsHeader } from './_components/student-notification-header';
import { StudentNotificationForm } from './_components/student-notifications-form';
import { StudentNotificationsTable } from './_components/student-notifications-table';
import { studentNotificationsColumns } from './_components/student-notifications-table/student-notifications-columns';
import {
	type StudentNotificationsFormSchemaType,
	studentNotifications,
} from './_schema';

export default function StudentNotifications() {
	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const params = useParams<{ id: string }>() as { id: string };

	const { take, page } = usePagination();
	const { userData } = useUserStore();

	const query = {
		branch_id: userData?.active_branch_id!,
		page,
		student_id: params?.id,
		take,
	};

	const { data, isLoading } =
		useStudentNotificationsControllerGetStudentNotificationsByFilter<
			APIResponse<TStudentNotifications>
		>(
			{
				branch_id: userData?.active_branch_id as string,
				page,
				student_id: params?.id!,
				take,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id && !!params?.id,
					queryKey: ['std-notify', query],
				},
			},
		);

	const [, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();
	const { columns } = studentNotificationsColumns({ setActions });

	const form = useForm<StudentNotificationsFormSchemaType>({
		resolver: zodResolver(studentNotifications(t)),
		mode: 'onChange',
		defaultValues: {
			description: '',
		},
	});

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setActions({ isOpen: modalState, type: 'create' });
			reset();
		},
	});

	return (
		<Form {...form}>
			<Credenza
				open={actions.isOpen}
				onOpenChange={(open) => handleStateChange(open)}
			>
				<StudentNotificationsHeader
					total={data?.meta?.total!}
					setActions={setActions}
				/>
				{!isLoading && !data?.data?.length ? (
					<EmptyPlaceholder>
						<EmptyPlaceholder.Icon icon={<Bell className="h-8 w-8" />} />
						<EmptyPlaceholder.Title>
							{t("Eslatmalar ro'yhati mavjud emas")}
						</EmptyPlaceholder.Title>
						<EmptyPlaceholder.Description>
							{t('Siz hali hech qanday eslatma qoʻshmagansiz')}
						</EmptyPlaceholder.Description>
					</EmptyPlaceholder>
				) : (
					<StudentNotificationsTable
						columns={columns}
						data={data?.data || []}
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
							{t("Eslatma qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<StudentNotificationForm close={setActions} />
				</CredenzaContent>
			</Credenza>
			<Pagination total={data?.meta?.total!} />
		</Form>
	);
}
