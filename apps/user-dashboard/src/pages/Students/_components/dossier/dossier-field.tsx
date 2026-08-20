import { CreateDynamicFieldDefinitionDtoType } from '@esm-front/shared';
import {
	Checkbox,
	DatePicker,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	NumberInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../components/dynamic-definition-fields/dynamic-defination-field-form';

interface DossierFieldProps {
	definition: DynamicFieldDefinitionControllerFindOneDtoType;
	index: number;
}

/**
 * A single dynamic-field input, rendered like the rest of the student form —
 * FormLabel + input, nothing extra.
 */
export default function DossierField({ definition, index }: DossierFieldProps) {
	const { t } = useTranslation();
	const { control, clearErrors } = useFormContext();

	switch (definition.type) {
		case CreateDynamicFieldDefinitionDtoType.TEXT:
			return (
				<FormField
					control={control}
					name={`dynamic_values.${index}.string_value`}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired={definition.required}>
								{definition.label}
							</FormLabel>
							<FormControl>
								<Input
									type="text"
									placeholder={definition.label}
									{...field}
									value={field.value ?? ''}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			);

		case CreateDynamicFieldDefinitionDtoType.NUMBER:
			return (
				<FormField
					control={control}
					name={`dynamic_values.${index}.number_value`}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired={definition.required}>
								{definition.label}
							</FormLabel>
							<FormControl>
								<NumberInput
									stepper={1}
									min={0}
									max={Number.POSITIVE_INFINITY}
									value={field.value ?? undefined}
									onValueChange={(v) => field.onChange(v)}
									placeholder={t('Raqam kiriting')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			);

		case CreateDynamicFieldDefinitionDtoType.DATE:
			return (
				<FormField
					control={control}
					name={`dynamic_values.${index}.date_value`}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired={definition.required}>
								{definition.label}
							</FormLabel>
							<FormControl>
								<DatePicker
									selected={field.value ?? null}
									onSelect={(selected) => field.onChange(selected)}
									placeholderText={t('Sana tanlang')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			);

		case CreateDynamicFieldDefinitionDtoType.BOOLEAN:
			return (
				<FormField
					control={control}
					name={`dynamic_values.${index}.boolean_value`}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired={definition.required}>
								{definition.label}
							</FormLabel>
							<FormControl>
								<div className="flex items-center gap-2">
									<Checkbox
										checked={!!field.value}
										onCheckedChange={(v) => field.onChange(!!v)}
									/>
									<span className="text-muted-foreground text-sm">
										{field.value ? t('Ha') : t("Yo'q")}
									</span>
								</div>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			);

		case CreateDynamicFieldDefinitionDtoType.SELECT:
		case CreateDynamicFieldDefinitionDtoType.MULTI_SELECT: {
			const isMulti =
				definition.type === CreateDynamicFieldDefinitionDtoType.MULTI_SELECT;
			return (
				<FormField
					control={control}
					name={`dynamic_values.${index}.options`}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired={definition.required}>
								{definition.label}
							</FormLabel>
							<FormControl>
								<ReactSelect
									value={isMulti ? field.value : field.value?.[0]}
									onChange={(values) => {
										if (isMulti) {
											field.onChange(values as string[]);
										} else {
											field.onChange(values ? [values] : []);
										}
										clearErrors(`dynamic_values.${index}.options`);
									}}
									placeholder={
										isMulti ? t('Bir nechta tanlov belgilang') : t('Tanlovni belgilang')
									}
									menuPlacement="top"
									isMulti={isMulti}
									inputId={`dynamic_values.${index}.options`}
									options={definition?.options?.map((option) => ({
										value: option.id,
										label: option.label,
									}))}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			);
		}

		default:
			return null;
	}
}
