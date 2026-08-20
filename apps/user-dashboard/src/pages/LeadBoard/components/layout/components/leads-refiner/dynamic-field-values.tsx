import { CreateDynamicFieldDefinitionDtoType } from '@esm-front/shared';
import {
	Checkbox,
	FormControl,
	FormDatePickerComponent,
	FormField,
	FormItem,
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	Label,
	ReactSelect,
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { DebouncedInputGroupInput } from '../../../../../../components/debounced-input';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import type { LeadFilterSchemaType } from './schema';

interface LeadsRefinerDynamicFieldValuesProps {
	dynamicFieldDefinitions: Array<DynamicFieldDefinitionControllerFindOneDtoType>;
}

export default function LeadsRefinerDynamicFieldValues({
	dynamicFieldDefinitions,
}: LeadsRefinerDynamicFieldValuesProps) {
	const { t } = useTranslation();

	const {
		formState: { errors },
	} = useFormContext<LeadFilterSchemaType>();

	const stringOperators = [
		{ label: t("O'z ichiga oladi"), value: 'contains' },
		{ label: t("O'z ichiga olmaydi"), value: 'not_contains' },
		{ label: t('Teng'), value: 'equals' },
		{ label: t('Teng emas'), value: 'not_equals' },
	];

	const numberOperators = [
		{ label: t('Teng'), value: 'equals' },
		{ label: t('Teng emas'), value: 'not_equals' },
		{ label: t('Katta'), value: 'greater_than' },
		{ label: t('Kichik'), value: 'less_than' },
	];

	return dynamicFieldDefinitions?.map((dynamicField, index) => {
		const baseName = `dynamic_field_filters.${index}` as const;
		const getName = <
			K extends keyof NonNullable<
				LeadFilterSchemaType['dynamic_field_filters']
			>[number],
		>(
			key: K,
		) => `${baseName}.${key}` as const;

		switch (dynamicField.type) {
			case CreateDynamicFieldDefinitionDtoType.TEXT:
				return (
					<div key={dynamicField.id}>
						<Label className="mb-0.5">{dynamicField.label}</Label>
						<InputGroup>
							<FormField
								name={getName('string_value')}
								render={({ field }) => (
									<DebouncedInputGroupInput
										ref={field.ref}
										name={field.name}
										onBlur={field.onBlur}
										value={field.value ?? ''}
										onValueChange={field.onChange}
										placeholder={t("Matn bo'yicha")}
									/>
								)}
							/>

							<FormField
								name={getName('string_operator')}
								render={({ field }) => (
									<InputGroupAddon align="inline-end">
										<Select onValueChange={field.onChange} value={field.value ?? ''}>
											<SelectTrigger className="border-none">
												<SelectValue placeholder={t('Operator tanlang')} />
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													<SelectLabel>{t('Matn operatorlari')}</SelectLabel>
													{stringOperators.map((operator) => (
														<SelectItem key={operator.value} value={operator.value}>
															{operator.label}
														</SelectItem>
													))}
												</SelectGroup>
											</SelectContent>
										</Select>
									</InputGroupAddon>
								)}
							/>
						</InputGroup>
					</div>
				);

			case CreateDynamicFieldDefinitionDtoType.NUMBER:
				return (
					<div key={dynamicField.id}>
						<Label className="mb-0.5">{dynamicField.label}</Label>
						<InputGroup>
							<FormField
								name={getName('number_value')}
								render={({ field }) => (
									<InputGroupInput
										type="number"
										value={field.value ?? ''}
										onChange={(e) =>
											field.onChange(e.target.value ? Number(e.target.value) : undefined)
										}
										placeholder={t("Son bo'yicha")}
									/>
								)}
							/>

							<FormField
								name={getName('number_operator')}
								render={({ field }) => (
									<InputGroupAddon align="inline-end">
										<Select onValueChange={field.onChange} value={field.value ?? ''}>
											<SelectTrigger className="border-none">
												<SelectValue placeholder={t('Operator tanlang')} />
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													<SelectLabel>{t('Son operatorlari')}</SelectLabel>
													{numberOperators.map((operator) => (
														<SelectItem key={operator.value} value={operator.value}>
															{operator.label}
														</SelectItem>
													))}
												</SelectGroup>
											</SelectContent>
										</Select>
									</InputGroupAddon>
								)}
							/>
						</InputGroup>
					</div>
				);

			case CreateDynamicFieldDefinitionDtoType.BOOLEAN:
				return (
					<FormField
						key={dynamicField.id}
						name={getName('boolean_value')}
						render={({ field }) => (
							<FormItem className="flex items-center justify-between">
								<Label className="mb-0.5">{dynamicField.label}</Label>
								<FormControl>
									<Checkbox
										checked={field.value ?? false}
										onCheckedChange={field.onChange}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				);

			case CreateDynamicFieldDefinitionDtoType.DATE:
				return (
					<div key={dynamicField.id} className="col-span-1 sm:col-span-2">
						<Label className="mb-0.5">{dynamicField.label}</Label>
						<div className="grid grid-cols-2 gap-2">
							<FormDatePickerComponent
								name={getName('date_from')}
								label={t('Dan')}
								placeholderText={t('Dan')}
							/>
							<FormDatePickerComponent
								name={getName('date_to')}
								label={t('Gacha')}
								placeholderText={t('Gacha')}
							/>
						</div>
					</div>
				);

			case CreateDynamicFieldDefinitionDtoType.SELECT:
				return (
					<FormField
						key={dynamicField.id}
						name={getName('options')}
						render={({ field }) => (
							<FormItem className="space-y-1">
								<Label className="mb-0.5">{dynamicField.label}</Label>
								<FormControl>
									<Select
										onValueChange={(val) => field.onChange([val])}
										value={field.value?.[0] ?? ''}
									>
										<SelectTrigger>
											<SelectValue placeholder={t('Tanlang')} />
										</SelectTrigger>
										<SelectContent>
											{dynamicField.options?.map((opt) => (
												<SelectItem key={opt.id} value={opt.value}>
													{opt.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</FormControl>
							</FormItem>
						)}
					/>
				);

			case CreateDynamicFieldDefinitionDtoType.MULTI_SELECT:
				return (
					<FormField
						key={dynamicField.id}
						name={getName('options')}
						render={({ field }) => (
							<FormItem className="space-y-1 w-full">
								<Label className="mb-0.5">{dynamicField.label}</Label>
								<FormControl>
									<ReactSelect
										placeholder={t('Tanlang')}
										options={dynamicField.options}
										value={field.value}
										isMulti
										onChange={(val) => field.onChange(val)}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				);

			default:
				return null;
		}
	});
}
