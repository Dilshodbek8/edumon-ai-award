import type { DynamicFieldFilterForLeadBoardDto } from '@esm-front/shared';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import type { DynamicFieldFilterType } from './schema';

export const createDynamicFieldDefaults = (
	dynamicFields: DynamicFieldDefinitionControllerFindOneDtoType[] = [],
) => {
	return dynamicFields.map((field) => ({
		field_id: field.id,
		string_value: undefined,
		boolean_value: undefined,
		date_from: undefined,
		date_to: undefined,
		number_value: undefined,
		number_operator: undefined,
		string_operator: undefined,
		options: undefined,
		number_value_upper: undefined,
	}));
};

const cleanDynamicFieldFilters = (
	filters: DynamicFieldFilterType[] = [],
): DynamicFieldFilterForLeadBoardDto[] => {
	return filters
		.map((filter) => {
			const cleanedFilter = Object.fromEntries(
				Object.entries({
					field_id: filter.field_id,
					string_value: filter.string_value,
					boolean_value: filter.boolean_value,
					date_from: filter.date_from,
					date_to: filter.date_to,
					number_value: filter.number_value,
					number_operator: filter.number_operator,
					string_operator: filter.string_operator,
					options: filter.options,
					number_value_upper: filter.number_value_upper,
				}).filter(([_, value]) => value !== undefined && value !== ''),
			);

			return cleanedFilter.field_id && Object.keys(cleanedFilter).length > 1
				? (cleanedFilter as unknown as DynamicFieldFilterForLeadBoardDto)
				: null;
		})
		.filter(Boolean) as DynamicFieldFilterForLeadBoardDto[];
};

export default cleanDynamicFieldFilters;

export const cleanLeadsRefinerPayload = (data: Object) => {
	return Object.fromEntries(
		Object.entries(data).filter(([_, value]) => {
			if (value === undefined || value === '') return false;
			if (Array.isArray(value) && value.length === 0) return false;
			return true;
		}),
	);
};
