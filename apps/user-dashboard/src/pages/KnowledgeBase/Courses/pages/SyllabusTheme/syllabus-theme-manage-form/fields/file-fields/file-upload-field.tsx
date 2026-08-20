import { handleApiError, useFileControllerUploadFile } from '@esm-front/shared';
import {
	FileUploader,
	FormControl,
	FormField,
	FormItem,
} from '@esm-front/shared-ui';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import type { FC } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import type { TSyllabusFormValuesSchema } from '../../schema';

interface Props {
	readonly homeworkIndex: number;
	readonly index: number;
	readonly uploadedHomeworkFile: UploadedFileInfoProps | string;
}

export const FileUploadField: FC<Props> = ({
	homeworkIndex,
	index,
	uploadedHomeworkFile,
}) => {
	const { userData } = useUserStore();
	const { control, setValue } = useFormContext<TSyllabusFormValuesSchema>();
	const defaultValue = useWatch({
		control,
		name: `themes.${index}.homeworks.${homeworkIndex}.file_id`,
	});

	const postMutation = useFileControllerUploadFile();

	function handleFileUpload(file: File | undefined, field: any) {
		if (file) {
			postMutation.mutate(
				{
					data: { file: file!, org_id: userData?.active_org_id! },
				},
				{
					onSuccess: (res) => {
						const typedRes = res as unknown as UploadedFileInfoProps;

						field.onChange(typedRes?.id);
						setValue(
							`themes.${index}.homeworks.${homeworkIndex}.file_id`,
							typedRes?.id,
						);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			field.onChange(undefined);
		}
	}

	function handleDeleteSuccess() {
		setValue(`themes.${index}.homeworks.${homeworkIndex}.file_id`, undefined);
	}

	return (
		<FormField
			name={`themes.${index}.homeworks.${homeworkIndex}.file_id`}
			control={control}
			render={({ field }) => {
				return (
					<FormItem className="my-3">
						<FormControl>
							<FileUploader
								acceptFilesPlaceholder="DOC, DOCX, PDF, PNG, JPG (max:5mb)"
								accept={{
									'application/pdf': ['.pdf'],
									'application/msword': ['.doc'],
									'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
										['.docx'],
									'image/png': ['.png'],
									'image/jpeg': ['.jpg', '.jpeg'],
								}}
								isDeletePermissionGranted={true}
								onValueChange={(file) => handleFileUpload(file, field)}
								onDeleteSuccess={handleDeleteSuccess}
								uploadedFileInfo={uploadedHomeworkFile as UploadedFileInfoProps}
								file_identifier={defaultValue as string}
							/>
						</FormControl>
					</FormItem>
				);
			}}
		/>
	);
};
