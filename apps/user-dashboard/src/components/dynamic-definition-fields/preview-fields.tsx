import { CreateDynamicFieldDefinitionDtoType } from '@esm-front/shared';
import {
	Checkbox,
	DatePicker,
	Input,
	NumberInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	dynamicDefinitionFieldId?: string;
	dynamicDefinitionFieldType?: CreateDynamicFieldDefinitionDtoType;
	options?: Array<{ label?: string; value?: string; field_id?: string }>;
	onValueChange?: (
		value: string | number | Date | boolean | Array<string>,
	) => void;
	value?: string | number | Date | boolean | Array<string>;
}
export default function DynamicDefinitionField({
	dynamicDefinitionFieldType,
	options,
	onValueChange,
	value,
}: Props) {
	const { t } = useTranslation();
	const [checked, setChecked] = useState(false);

	const baseOptions =
		options?.map((option) => ({
			...option,
			label: option.label || '',
			value: option.value || '',
		})) || [];

	function handleInputValueChange(value: string) {
		onValueChange?.(value);
	}

	function handleNumberValueChange(value: number) {
		onValueChange?.(value);
	}

	function handleDateValueChange(value: Date) {
		onValueChange?.(value);
	}

	function handleBooleanValueChange(value: boolean) {
		setChecked(value);
		onValueChange?.(value);
	}

	switch (dynamicDefinitionFieldType) {
		case CreateDynamicFieldDefinitionDtoType.TEXT:
			return (
				<Input
					placeholder={t('Maydonni kiriting')}
					value={value as string}
					onChange={(e) => handleInputValueChange(e.target.value)}
				/>
			);
		case CreateDynamicFieldDefinitionDtoType.NUMBER:
			return (
				<div className="relative w-full">
					<NumberInput
						stepper={5}
						onValueChange={(value) => handleNumberValueChange(value as number)}
						value={value as number}
						min={1}
						max={Number.POSITIVE_INFINITY}
						placeholder={t('Raqamni kiriting')}
					/>
				</div>
			);
		case CreateDynamicFieldDefinitionDtoType.DATE:
			return (
				<DatePicker
					selected={value as Date}
					onSelect={(value) => handleDateValueChange(value as Date)}
					placeholderText={t('Sana kiriting')}
				/>
			);
		case CreateDynamicFieldDefinitionDtoType.SELECT:
			return (
				<ReactSelect
					options={baseOptions}
					placeholder={t('Tanlovni belgilang')}
					value={value as string}
					onChange={(selectedOption) => {
						onValueChange?.(selectedOption as string);
					}}
				/>
			);

		case CreateDynamicFieldDefinitionDtoType.BOOLEAN:
			return (
				<Checkbox
					checked={checked}
					onCheckedChange={(value) => handleBooleanValueChange(value as boolean)}
				/>
			);

		case CreateDynamicFieldDefinitionDtoType.MULTI_SELECT:
			return (
				<ReactSelect
					options={baseOptions}
					isMulti
					menuPlacement="top"
					placeholder={t('Bir nechta tanlov belgilang')}
					value={value as Array<string>}
					onChange={(selectedOption) => {
						onValueChange?.(selectedOption as Array<string>);
					}}
				/>
			);
		default:
			return null;
	}
}
