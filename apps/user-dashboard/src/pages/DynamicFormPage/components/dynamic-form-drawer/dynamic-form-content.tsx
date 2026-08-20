import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FileUploader,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	Textarea,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useFormSubmit } from '../../hooks/useFormSubmitHandler';
import type { formSchemaType } from '../../schema';
import { LeadSectionsField } from './fields/lead-sections';
import { LeadSourceField } from './fields/lead-source';

const DynamicFormContent = () => {
	const { t } = useTranslation();
	const { onSubmit, isPending } = useFormSubmit();
	const {
		handleSubmit,
		control,
		formState: { isDirty, isValid },
	} = useFormContext<formSchemaType>();

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			autoComplete="off"
			className="overflow-y-auto h-full flex flex-col justify-around"
		>
			<div className="flex h-full flex-col gap-2 px-4 pb-2">
				<FormInput
					control={control}
					name="name"
					label={t('Shakl Nomi')}
					placeholder={t('Shakl nomini kiriting')}
					className="text-sm"
					isRequired={true}
					autoFocus
				/>
				<LeadSourceField control={control} />
				<LeadSectionsField control={control} />
				<FormField
					control={control}
					name="description"
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Shakl tavsifi')}</FormLabel>
							<FormControl>
								<Textarea placeholder={t('Shakl tavsifini kiriting')} {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name="file"
					render={({ field }) => (
						<FormItem className="space-y-1">
							<FormLabel className="text-sm">{t('Banner rasmi')}</FormLabel>
							<FormControl>
								<FileUploader
									onValueChange={(file) => {
										if (file) field.onChange(file);
									}}
									accept={{
										'image/*': ['.png', '.jpg', '.jpeg'],
									}}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>
			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle ">
					<CredenzaClose asChild>
						<Button
							className="w-full shadow-none hover:bg-background"
							variant="outline"
							disabled={isPending}
							type="reset"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button disabled={!isValid || !isDirty} loading={isPending} full>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
};

export default DynamicFormContent;
