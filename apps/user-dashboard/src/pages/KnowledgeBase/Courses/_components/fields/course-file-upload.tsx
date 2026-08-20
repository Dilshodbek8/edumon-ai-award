import { handleApiError, useFileControllerDelete } from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	FileUploader,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@esm-front/shared-ui';
import type { TCourse } from '@esm-front/shared/types';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { queryClient } from '../../../../../main';
import { useOnSubmit } from '../../hooks/useOnSubmit';
import type { courseFormSchemaType } from '../../schema';

interface Props {
	readonly course: TCourse;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export const CourseFileUploadField: FC<Props> = ({
	setOpen,
	course,
}: Props) => {
	const { t } = useTranslation();
	const { control } = useFormContext<courseFormSchemaType>();

	const deleteMutation = useFileControllerDelete();
	const [id] = useQueryState('id', parseAsString);

	const { onSubmit } = useOnSubmit({ setOpen });
	const fields = useWatch<courseFormSchemaType>({ control });

	function handleFile(id: string) {
		deleteMutation.mutate(
			{ idOrPath: id },
			{
				onSuccess: () => {
					onSubmit({
						name: fields?.name!,
						logo: null,
						branches: fields?.branches!,
						code: fields?.code!,
						cost: fields?.cost!,
						course_duration: fields?.course_duration!,
						course_type: fields?.course_type!,
						lesson_duration: fields?.lesson_duration!,
						subject_id: fields?.subject_id!,
					});
					queryClient.invalidateQueries({
						queryKey: ['course', id],
					});
				},
				onError: (res) => handleApiError(res),
			},
		);
	}

	return (
		<FormField
			name="logo"
			control={control}
			render={({ field }) => (
				<FormItem className="space-y-1">
					<FormLabel htmlFor="logo">{t('Kurs rasmi')}</FormLabel>
					<FormControl>
						<FileUploader
							file_identifier={field.value as string}
							onValueChange={(file) => {
								if (file) {
									field.onChange(file);
								} else {
									field.onChange(null);
								}
							}}
							uploadedFileInfo={course?.logo}
							removeUploadedFile={() => handleFile(field.value as string)}
							acceptFilesPlaceholder={t('JPG or PNG (max 2MB)')}
							accept={{ 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
