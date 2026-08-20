import { handleApiError, useFileControllerDelete } from '@esm-front/shared';
import {
	FileUploader,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@esm-front/shared-ui';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import {
	type ControllerRenderProps,
	useFormContext,
	useWatch,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useSubmitOrganizationHandler from '../hooks/use-submit-organization-handler';
import type { OrganizationFormSchemaType } from '../schema';

interface Props {
	readonly uploadedFileInfo: UploadedFileInfoProps;
	readonly close: (value: boolean) => void;
}

export function OrganizationLogoField({ close, uploadedFileInfo }: Props) {
	const { control } = useFormContext<OrganizationFormSchemaType>();

	const fields = useWatch<OrganizationFormSchemaType>({
		control,
	});

	const { t } = useTranslation();

	const { onSubmit } = useSubmitOrganizationHandler({
		close,
	});

	const deleteMutation = useFileControllerDelete();

	function handleRemove(
		field: ControllerRenderProps<OrganizationFormSchemaType, 'logo'>,
	) {
		const payload = {
			address: fields?.address,
			business_owner: {
				first_name: fields?.business_owner?.first_name!,
				last_name: fields?.business_owner?.last_name!,
				phone_number: fields?.business_owner?.phone_number!,
			},
			logo: null,
			name: fields?.name!,
			phone_number: fields?.phone_number as string,
		};
		deleteMutation.mutate(
			{ idOrPath: field.value as string },
			{
				onSuccess: () => {
					field.onChange(null);
					onSubmit(payload);
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	function handleOnValueChange(
		field: ControllerRenderProps<OrganizationFormSchemaType, 'logo'>,
		file: File | undefined,
	) {
		if (file) {
			field.onChange(file);
		} else {
			field.onChange(null);
		}
	}

	return (
		<FormField
			control={control}
			name="logo"
			render={({ field }) => {
				return (
					<FormItem className="space-y-1">
						<FormLabel htmlFor="logo">{t('Logo')}</FormLabel>
						<FormControl>
							<FileUploader
								onValueChange={(file) => handleOnValueChange(field, file)}
								uploadedFileInfo={uploadedFileInfo}
								file_identifier={field.value as string}
								removeUploadedFile={() => handleRemove(field)}
								accept={{ 'image/*': ['.jpg', '.jpeg', '.png'] }}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				);
			}}
		/>
	);
}
