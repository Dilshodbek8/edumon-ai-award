import { useRoomControllerGetResource } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	Pagination,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { RoomType } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { AxiosError } from 'axios';
import { Building2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import RoomForm from './components/room-forms';
import { RoomHeader } from './components/room-header';
import { roomsTableColumns } from './components/rooms-table/columns';
import { parseAsString, useQueryState } from 'nuqs';
import { roomFormSchema, type roomFormSchemaType } from './schema';

const Rooms = () => {
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const [open, setOpen] = useState(false);

	const { userData } = useUserStore();

	const { data, isLoading, error } = useRoomControllerGetResource<
		APIResponse<RoomType>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			page,
			take,
		},
		{
			query: {
				queryKey: [
					'rooms',
					removeFalseFields({
						page,
						take,
						branch_id: userData?.active_branch_id as string,
					}),
				],
			},
		},
	);

	const [, setId] = useQueryState('id', parseAsString);
	const { columns } = roomsTableColumns({ setOpen });

	const form = useForm<roomFormSchemaType>({
		resolver: zodResolver(roomFormSchema(t)),
		mode: 'onChange', // Validate on change
		defaultValues: {
			seats: 0,
			name: '',
		},
	});

	const { isDirty } = form.formState;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			form.reset();
		},
	});

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data?.message);
	}

	return (
		<Form {...form}>
			<RoomHeader setOpen={setOpen} total={data?.meta?.total!} />
			<DataTable
				columns={columns}
				empty={{
					title: t("Xona ro'yhati mavjud emas"),
					subtitle: t('Siz hali hech qanday xona qushmagansiz'),
					icon: (
						<Button
							variant="outline"
							size="icon"
							className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
						>
							<Building2 className="h-5 w-5" />
						</Button>
					),
				}}
				isLoading={isLoading}
				data={data ? data?.data : []}
			/>
			<Credenza open={open} onOpenChange={handleStateChange}>
				<CredenzaContent className="px-0 pb-0 sm:w-full md:max-w-md">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Building2 className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t("Xona qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<RoomForm close={setOpen} />
				</CredenzaContent>
			</Credenza>

			<Pagination total={data?.meta?.total} />
		</Form>
	);
};

export default Rooms;
