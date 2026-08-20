import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	useAdministrationControllerCreateModerators,
	useVirtualRoleControllerGetResource,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FormPasswordField,
	PhoneInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { Scope } from '@esm-front/shared';
import type { RoleData } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { AxiosError } from 'axios';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';
import useUserStore from '../../../../../../store/useUserDataStore';
import type { ModeratorsSchema } from '../../schema';

export function ModeratorsForm({
	setOpen,
}: {
	setOpen: Dispatch<SetStateAction<boolean>>;
}) {
	const formContext = useFormContext<ModeratorsSchema>();
	const { t } = useTranslation();
	const {
		formState: { isDirty, isValid },
	} = formContext;

	const { mutateAsync } = useAdministrationControllerCreateModerators();

	const { userData } = useUserStore();

	const { data: vRoles, isLoading: roleLoading } =
		useVirtualRoleControllerGetResource<APIResponse<RoleData>>({
			page: PAGE_START,
			take: TAKE_DATA_LIMIT,
			scope: Scope.INNER,
			pageable: false,
		});

	const roleOptions = useCreateSelectOptions(vRoles?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	function onSubmit(values: ModeratorsSchema) {
		mutateAsync(
			{
				data: {
					first_name: values.first_name,
					last_name: values.last_name,
					phone_number: values.phone_number,
					virtual_role_id: values.virtual_role_id,
					password: values.password,
					created_by_id: userData?.worker_id!,
				},
			},
			{
				onSuccess: () => {
					setOpen(false);
					formContext.reset();
					toast.success(t('Successfully created'));
					queryClient.invalidateQueries({ queryKey: ['administration/users'] });
				},
				onError: (err) => {
					if (err instanceof AxiosError) {
						toast.error(t(err.response?.data.message?.toString()));
					}
				},
			},
		);
	}

	return (
		<form
			autoSave="off"
			autoComplete="off"
			autoCorrect="off"
			onSubmit={formContext.handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around"
		>
			<div className="flex h-full flex-col gap-3 px-4">
				<FormInput
					control={formContext.control}
					name="first_name"
					label={t('Nazoratchi ismi')}
					placeholder={t('Nazoratchi ismini kiriting')}
					isRequired={true}
				/>
				<FormInput
					control={formContext.control}
					name="last_name"
					label={t('Nazoratchi familiyasi')}
					placeholder={t('Nazoratchi famailyasini kiriting')}
					isRequired={true}
					autoComplete="off"
					autoCorrect="off"
				/>
				<FormPasswordField
					placeholder={t('Parolni kiriting')}
					name="password"
					autoComplete="password"
					autoSave="off"
				/>
				<FormField
					control={formContext.control}
					name="phone_number"
					render={({ field }) => {
						return (
							<FormItem>
								<FormLabel isRequired>{t('Tel')}</FormLabel>
								<FormControl>
									<PhoneInput {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>
				<FormField
					control={formContext.control}
					name={'virtual_role_id'}
					render={({ field }) => {
						return (
							<FormItem className="w-full">
								<FormLabel isRequired>{t('Nazoratchi roli')}</FormLabel>
								<FormControl>
									<ReactSelect
										{...field}
										isLoading={roleLoading}
										placeholder={t("Ro'llardan tanlash")}
										options={roleOptions}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						);
					}}
				/>
			</div>
			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
					<CredenzaClose asChild>
						<Button
							type="button"
							variant="outline"
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						className="w-full"
						type="submit"
						loading={false}
						disabled={!isDirty || !isValid}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}
