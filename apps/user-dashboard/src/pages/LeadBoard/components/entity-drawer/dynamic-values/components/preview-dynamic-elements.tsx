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
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';

interface Props {
	readonly dynamicFieldDefinitions: Array<DynamicFieldDefinitionControllerFindOneDtoType>;
}

export default function PreviewDynamicElements({
	dynamicFieldDefinitions,
}: Props) {
	const { t } = useTranslation();
	const { clearErrors } = useFormContext();

	if (!dynamicFieldDefinitions?.length) return null;

	return (
		<div className="flex flex-col gap-3 rounded-xl border bg-veil p-4">
			<h3 className="font-medium text-sm">{t('Dinamik maydonlar')}</h3>
			<div className="grid grid-cols-1 gap-3 xl:grid-cols-3 lg:grid-cols-2 md:grid-cols-2 sm:grid-cols-1">
				{dynamicFieldDefinitions.map((dynamicField, index) => {
					if (dynamicField.type === CreateDynamicFieldDefinitionDtoType.TEXT) {
						return (
							<div key={dynamicField.id} className="space-y-1">
								<FormField
									name={`dynamic_values.${index}.string_value`}
									render={({ field }) => (
										<FormItem>
											<FormLabel isRequired={dynamicField.required}>
												{dynamicField.label}
											</FormLabel>
											<FormControl>
												<Input type="text" placeholder={dynamicField.label} {...field} />
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
						);
					}

					if (dynamicField.type === CreateDynamicFieldDefinitionDtoType.NUMBER) {
						return (
							<FormField
								key={dynamicField.id}
								name={`dynamic_values.${index}.number_value`}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired={dynamicField.required}>
											{dynamicField.label}
										</FormLabel>
										<FormControl>
											<NumberInput
												stepper={5}
												min={1}
												max={Number.POSITIVE_INFINITY}
												value={field.value ?? undefined}
												onValueChange={(value) => field.onChange(value)}
												placeholder={t('Raqamni kiriting')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						);
					}

					if (dynamicField.type === CreateDynamicFieldDefinitionDtoType.DATE) {
						return (
							<FormField
								key={dynamicField.id}
								name={`dynamic_values.${index}.date_value`}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired={dynamicField.required}>
											{dynamicField.label}
										</FormLabel>
										<FormControl>
											<DatePicker
												selected={field.value ?? null}
												onSelect={(selected) => field.onChange(selected)}
												placeholderText={t('Sana kiriting')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						);
					}

					if (dynamicField.type === CreateDynamicFieldDefinitionDtoType.BOOLEAN) {
						return (
							<FormField
								key={dynamicField.id}
								name={`dynamic_values.${index}.boolean_value`}
								render={({ field }) => (
									<FormItem className="space-y-2">
										<FormLabel isRequired={dynamicField.required}>
											{dynamicField.label}
										</FormLabel>
										<FormControl>
											<div className="flex items-center">
												<Checkbox
													checked={field.value as boolean}
													onCheckedChange={(value) => field.onChange(value as boolean)}
												/>
											</div>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						);
					}

					if (
						dynamicField.type === CreateDynamicFieldDefinitionDtoType.SELECT ||
						dynamicField.type === CreateDynamicFieldDefinitionDtoType.MULTI_SELECT
					) {
						return (
							<FormField
								key={dynamicField.id}
								name={`dynamic_values.${index}.options`}
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired={dynamicField.required}>
											{dynamicField.label}
										</FormLabel>
										<FormControl>
											<ReactSelect
												value={
													dynamicField.type ===
													CreateDynamicFieldDefinitionDtoType.MULTI_SELECT
														? field.value
														: field.value?.[0]
												}
												onChange={(values) => {
													if (
														dynamicField.type ===
														CreateDynamicFieldDefinitionDtoType.MULTI_SELECT
													) {
														field.onChange(values as string[]);
													} else {
														field.onChange([values] as string[]);
													}
													clearErrors(`dynamic_values.${index}.options`);
												}}
												placeholder={
													dynamicField.type ===
													CreateDynamicFieldDefinitionDtoType.MULTI_SELECT
														? t('Bir nechta tanlov belgilang')
														: t('Tanlovni belgilang')
												}
												menuPlacement="top"
												isMulti={
													dynamicField.type ===
													CreateDynamicFieldDefinitionDtoType.MULTI_SELECT
												}
												inputId={`dynamic_values.${index}.options`}
												options={dynamicField?.options?.map((option) => ({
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

					return null;
				})}
			</div>
		</div>
	);
}
