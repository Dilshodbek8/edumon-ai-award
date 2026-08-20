import { CreateDynamicFieldDefinitionDtoType } from '@esm-front/shared';
import {
	Checkbox,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { DebouncedInput } from '../../../../components/debounced-input';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../components/dynamic-definition-fields/dynamic-defination-field-form';

interface DossierFiltersProps {
	definitions: Array<DynamicFieldDefinitionControllerFindOneDtoType>;
}

/**
 * Flat dynamic-field filters rendered as children of the existing filter grid.
 * Each definition becomes a labeled input matching the other filter fields —
 * no accordions, no tags, no chips.
 */
export default function DossierFilters({ definitions }: DossierFiltersProps) {
	if (!definitions?.length) return null;

	return (
		<>
			{definitions.map((def, index) => (
				<DossierFilterField key={def.id} definition={def} index={index} />
			))}
		</>
	);
}

function DossierFilterField({
	definition,
	index,
}: {
	definition: DynamicFieldDefinitionControllerFindOneDtoType;
	index: number;
}) {
	const { t } = useTranslation();
	const { control } = useFormContext();
	const base = `dynamic_field_filters.${index}` as const;

	switch (definition.type) {
		case CreateDynamicFieldDefinitionDtoType.TEXT:
			return (
				<FormField
					control={control}
					name={`${base}.string_value`}
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel>{definition.label}</FormLabel>
							<FormControl>
								<DebouncedInput
									ref={field.ref}
									name={field.name}
									onBlur={field.onBlur}
									value={field.value ?? ''}
									onValueChange={field.onChange}
									placeholder={t("Matn bo'yicha")}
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
					name={`${base}.number_value`}
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel>{definition.label}</FormLabel>
							<FormControl>
								<Input
									type="number"
									value={field.value ?? ''}
									onChange={(e) =>
										field.onChange(e.target.value ? Number(e.target.value) : undefined)
									}
									placeholder={t("Son bo'yicha")}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			);

		case CreateDynamicFieldDefinitionDtoType.DATE:
			return (
				<FormItem className="w-full">
					<FormLabel>{definition.label}</FormLabel>
					<div className="grid grid-cols-2 gap-2">
						<FormField
							control={control}
							name={`${base}.date_from`}
							render={({ field }) => (
								<FormControl>
									<Input
										type="date"
										value={field.value ? String(field.value).split('T')[0] : ''}
										onChange={(e) =>
											field.onChange(
												e.target.value ? new Date(e.target.value).toISOString() : undefined,
											)
										}
										placeholder={t('Dan')}
									/>
								</FormControl>
							)}
						/>
						<FormField
							control={control}
							name={`${base}.date_to`}
							render={({ field }) => (
								<FormControl>
									<Input
										type="date"
										value={field.value ? String(field.value).split('T')[0] : ''}
										onChange={(e) =>
											field.onChange(
												e.target.value ? new Date(e.target.value).toISOString() : undefined,
											)
										}
										placeholder={t('Gacha')}
									/>
								</FormControl>
							)}
						/>
					</div>
				</FormItem>
			);

		case CreateDynamicFieldDefinitionDtoType.BOOLEAN:
			return (
				<FormField
					control={control}
					name={`${base}.boolean_value`}
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel>{definition.label}</FormLabel>
							<FormControl>
								<div className="flex items-center gap-2 rounded-md border bg-background px-3 py-2">
									<Checkbox
										checked={!!field.value}
										onCheckedChange={(v) =>
											field.onChange(v === 'indeterminate' ? undefined : !!v)
										}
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
					name={`${base}.options`}
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel>{definition.label}</FormLabel>
							<FormControl>
								<ReactSelect
									value={isMulti ? field.value : field.value?.[0]}
									onChange={(vals) =>
										field.onChange(isMulti ? (vals as string[]) : vals ? [vals] : [])
									}
									placeholder={isMulti ? t('Bir nechtani tanlang') : t('Tanlang')}
									isMulti={isMulti}
									options={definition.options?.map((o) => ({
										value: o.id,
										label: o.label,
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
