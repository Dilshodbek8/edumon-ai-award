import {
	Button,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormMessage,
	PhoneInput,
	ReactSelect,
	cn,
} from '@esm-front/shared-ui';
import { relationsOptions } from '@esm-front/shared/variables';
import { Minus, PlusIcon } from 'lucide-react';
import type { FC } from 'react';
import { type Control, useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CreateStudentFormSchemaType } from '../../schema';

interface FamilyMembersProps {
	control: Control<any>;
}

export const FamilyMembers: FC<FamilyMembersProps> = ({ control }) => {
	const { t } = useTranslation();

	const {
		formState: { errors },
	} = useFormContext<CreateStudentFormSchemaType>();

	const { fields, append, remove } = useFieldArray({
		control: control,
		name: 'parent',
	});

	function addMember() {
		append({
			type: undefined,
			phone_number: undefined,
			first_name: undefined,
			last_name: undefined,
		});
	}

	return (
		<div className="flex flex-col gap-1">
			{fields?.map((_field, index) => {
				return (
					<div key={_field.id} className="flex flex-col gap-2">
						<FormField
							control={control}
							name={`parent.${index}.type`}
							render={({ field }) => {
								return (
									<FormItem className="w-full">
										<FormControl>
											<ReactSelect
												onChange={field.onChange}
												isSearchable={false}
												className="text-sm"
												placeholder={t('Qarindoshlik turini tanlang')}
												options={relationsOptions(t)}
												value={field.value}
											/>
										</FormControl>
										{errors?.parent
											? errors.parent[index]?.type && (
													<FormMessage>{t('Ota ona turi kiritilmadi')}</FormMessage>
												)
											: null}
									</FormItem>
								);
							}}
						/>
						<div className="grid grid-cols-2 gap-2">
							<FormInput
								control={control}
								name={`parent.${index}.first_name`}
								className={cn('text-sm', errors?.parent && 'border-destructive')}
								placeholder={t('Ismini kiriting')}
							/>

							<FormInput
								control={control}
								name={`parent.${index}.last_name`}
								className={cn('text-sm', errors?.parent && 'border-destructive')}
								placeholder={t('Familiyasi kiriting')}
							/>
						</div>

						<FormField
							control={control}
							name={`parent.${index}.phone_number`}
							render={({ field }) => (
								<FormItem className="flex flex-col items-start">
									<FormControl className="w-full">
										<PhoneInput {...field} />
									</FormControl>
									<FormMessage className="text-red-500 text-sm" />
								</FormItem>
							)}
						/>

						<FormInput
							control={control}
							name={`parent.${index}.email`}
							className={cn('text-sm', errors?.parent && 'border-destructive')}
							placeholder={t('Email manzilni kiriting')}
						/>

						<Button
							className="w-max text-red-500 hover:text-foreground hover:text-red-500"
							variant="link"
							type="button"
							onClick={() => remove(index)}
							icon={<Minus className="h-5 w-5" />}
						>
							{t('Qarindoshni olib tashlash')}
						</Button>
					</div>
				);
			})}
			<Button
				className="w-max hover:text-foreground"
				variant="link"
				type="button"
				disabled={fields.length === 2}
				onClick={addMember}
				icon={<PlusIcon className="h-5 w-5" />}
			>
				{t("Qarindosh qo'shish")}
			</Button>
		</div>
	);
};
