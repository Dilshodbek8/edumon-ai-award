import { handleApiError, useFileControllerDelete } from '@esm-front/shared';
import {
	Button,
	CardFooter,
	FileUploader,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	PhoneInput,
} from '@esm-front/shared-ui';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import type { FC } from 'react';
import {
	type ControllerRenderProps,
	useFormContext,
	useWatch,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { OrganizationFormSchemaType } from '../_schema';
import useSubmitOrgDetailsHandler from '../hooks/use-submit-org-details-handler';
import OrgDetailsInfoAddress from './org-details-address';

interface Props {
	readonly orgFileInfo: UploadedFileInfoProps;
}

const OrgDetailsInfoForm: FC<Props> = ({ orgFileInfo }) => {
	const { control, handleSubmit, reset } =
		useFormContext<OrganizationFormSchemaType>();
	const { t } = useTranslation();
	const deleteMutation = useFileControllerDelete();
	const fields = useWatch<OrganizationFormSchemaType>({ control });
	const { onSubmit, isPending } = useSubmitOrgDetailsHandler();

	const handleLogoRemove = (
		field: ControllerRenderProps<OrganizationFormSchemaType, 'logo'>,
	) => {
		const payload = {
			address: {
				city_id: fields?.address?.city_id!,
				country_id: fields?.address?.country_id!,
				district_id: fields?.address?.district_id!,
				house_number: fields?.address?.house_number!,
				latitude: fields?.address?.latitude!,
				longitude: fields?.address?.longitude!,
				street: fields?.address?.street!,
				id: fields?.address?.id,
			},
			business_owner: {
				first_name: fields?.business_owner?.first_name!,
				last_name: fields?.business_owner?.last_name!,
				phone_number: fields?.business_owner?.phone_number!,
				id: fields.business_owner?.id,
				isBusinessOwner: fields.business_owner?.isBusinessOwner as boolean,
			},
			logo: null,
			name: fields?.name!,
			phone_number: fields?.phone_number!,
		};

		deleteMutation.mutate(
			{ idOrPath: field.value as string },
			{
				onSuccess: () => {
					field.onChange(null);
					onSubmit(payload);
					reset();
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	return (
		<form onSubmit={handleSubmit(onSubmit)}>
			<div className="grid items-start gap-5">
				<div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-2">
					<FormField
						control={control}
						name="logo"
						render={({ field }) => (
							<FormItem className="max-w-xl space-y-1">
								<FormLabel>{t('Organization logo')}</FormLabel>
								<FormControl>
									<FileUploader
										onValueChange={(file) => field.onChange(file)}
										uploadedFileInfo={orgFileInfo}
										accept={{ 'image/*': ['.jpg', '.jpeg', '.png'] }}
										file_identifier={field.value as string}
										removeUploadedFile={() => handleLogoRemove(field)}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
					<FormInput
						control={control}
						name="name"
						placeholder={t('Tashkilot nomini kiriting')}
						label={t('Tashkilot nomi')}
						isRequired
					/>

					<FormField
						control={control}
						name="phone_number"
						render={({ field }) => {
							return (
								<FormItem className="space-y-1">
									<FormLabel isRequired>{t('Tel')}</FormLabel>
									<FormControl>
										<PhoneInput {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
				</div>
				<div className="space-y-3">
					<h2 className="font-medium text-base">{t('Tadbirkor maʼlumotlari')}</h2>
					<div className="grid grid-cols-1 items-center gap-3 md:grid-cols-2">
						<FormInput
							control={control}
							name="business_owner.first_name"
							placeholder={t('Tadbirkor ismini kiriting')}
							label={t('Tadbirkor ismi')}
							isRequired
						/>
						<FormInput
							control={control}
							name="business_owner.last_name"
							placeholder={t('Enter owner last name')}
							label={t('Tadbirkor familiyasi kiriting')}
							isRequired
						/>

						<FormField
							control={control}
							name="business_owner.phone_number"
							render={({ field }) => {
								return (
									<FormItem className="space-y-1">
										<FormLabel isRequired>{t('Tadbirkor telefon raqami')}</FormLabel>
										<FormControl>
											<PhoneInput {...field} />
										</FormControl>
									</FormItem>
								);
							}}
						/>
					</div>
				</div>

				<OrgDetailsInfoAddress />

				<CardFooter className="flex justify-end gap-2">
					<Button disabled={isPending} type="reset" variant="outline">
						{t('Bekor qilish')}
					</Button>
					<Button loading={isPending} type="submit" variant="default">
						{t('Saqlash')}
					</Button>
				</CardFooter>
			</div>
		</form>
	);
};

export default OrgDetailsInfoForm;
