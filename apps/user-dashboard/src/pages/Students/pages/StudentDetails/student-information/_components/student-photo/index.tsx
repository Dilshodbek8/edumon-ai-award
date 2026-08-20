import { handleApiError, useFileControllerDelete } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	UserFileSelector,
} from '@esm-front/shared-ui';
import type { StudentType } from '@esm-front/shared/types';
import { useFormContext, useWatch } from 'react-hook-form';
import { usePatchStudentInformation } from '../../_hooks/usePatchStudentInformation';
import type { FormSchemaType } from '../../schema';

interface Props {
	defaultStudentValues: StudentType;
}

export const StudentPhoto = ({ defaultStudentValues }: Props) => {
	const { control } = useFormContext<FormSchemaType>();
	const fields = useWatch<FormSchemaType>({ control });
	const deleteMutation = useFileControllerDelete();

	const { handleOnSubmit } = usePatchStudentInformation({
		defaultStudentValues,
	});

	function handleDelete() {
		if (!fields.student_photo) return;
		deleteMutation.mutate(
			{
				idOrPath: fields.student_photo as string,
			},
			{
				onSuccess: () => {
					handleOnSubmit({
						...fields,
						student_photo: null,
						first_name: fields.first_name as string,
						last_name: fields.last_name as string,
						phone_number: fields.phone_number as string,
						parent: fields.parent || [],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	return (
		<FormField
			control={control}
			name="student_photo"
			render={({ field }) => {
				return (
					<FormItem>
						<FormControl>
							<UserFileSelector
								fileIdentifier={fields.student_photo as string}
								onValueChange={(file) => {
									if (file) field.onChange(file);
									if (!file) field.onChange(null);
								}}
								handleDelete={handleDelete}
							/>
						</FormControl>
					</FormItem>
				);
			}}
		/>
	);
};
