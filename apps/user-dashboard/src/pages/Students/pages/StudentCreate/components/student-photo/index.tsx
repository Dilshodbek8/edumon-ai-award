import {
	FormControl,
	FormField,
	FormItem,
	UserFileSelector,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import type { CreateStudentFormSchemaType } from '../../schema';

export const StudentPhoto = () => {
	const { control } = useFormContext<CreateStudentFormSchemaType>();
	return (
		<div>
			<FormField
				control={control}
				name="file"
				render={({ field }) => {
					return (
						<FormItem>
							<FormControl>
								<UserFileSelector onValueChange={field.onChange} />
							</FormControl>
						</FormItem>
					);
				}}
			/>
		</div>
	);
};
