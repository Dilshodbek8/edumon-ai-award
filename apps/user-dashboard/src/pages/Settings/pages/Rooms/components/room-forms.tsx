import {
	handleApiError,
	useRoomControllerCreate,
	useRoomControllerFindOne,
	useRoomControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	Form,
	FormInput,
	FormNumberInput,
	FullScreenLoader,
} from '@esm-front/shared-ui';
import type { RoomType } from '@esm-front/shared/types';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { parseAsString, useQueryState } from 'nuqs';
import type { roomFormSchemaType } from '../schema';

export default function RoomForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const { t } = useTranslation();
	const [id, setId] = useQueryState('id', parseAsString);

	const form = useFormContext<roomFormSchemaType>();

	const patchSingleRoomApi = useRoomControllerUpdate();

	const { data: room, isLoading } = useRoomControllerFindOne<RoomType>(
		id!,
		{},
		{
			query: { enabled: !!id },
		},
	);

	const createMutation = useRoomControllerCreate();
	const { userData } = useUserStore();

	function onSubmit(data: roomFormSchemaType) {
		const payload = {
			...data,
			branch_id: userData?.active_branch_id as string,
		};

		if (id) {
			patchSingleRoomApi.mutate(
				{
					id,
					data: payload,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['rooms'] });
						toast.success(t('Muvaffaqiyatli yagilandi'));
						close(false);
						setId(null);
						form.reset();
					},
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['rooms'] });
						toast.success(t('Successfully created'));
						close(false);
						form.reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	useEffect(() => {
		if (room) {
			form.reset({
				...room,
				seats: Number(room?.seats),
			});
		}
	}, [room]);

	const {
		handleSubmit,
		control,
		formState: { isDirty, isValid },
	} = form;

	return (
		<Form {...form}>
			{isLoading ? (
				<FullScreenLoader />
			) : (
				<form
					autoComplete="off"
					onSubmit={handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around gap-2"
				>
					<div className="flex h-full flex-col gap-2 px-4 pb-2">
						<FormInput
							placeholder={t('Xona Nomini kiriting')}
							control={control}
							name="name"
							isRequired={true}
							label={t('Xona Nomi')}
						/>
						<FormNumberInput
							control={control}
							isRequired={true}
							name="seats"
							placeholder={t("Xona o'rindiqlar sonini kiriting")}
							label={t("O'rindiqlar")}
						/>
					</div>
					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle">
							<CredenzaClose asChild>
								<Button
									disabled={patchSingleRoomApi.isPending || createMutation.isPending}
									type="reset"
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								disabled={!isDirty || !isValid}
								loading={patchSingleRoomApi.isPending || createMutation.isPending}
								className="w-full"
								type="submit"
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</Form>
	);
}
