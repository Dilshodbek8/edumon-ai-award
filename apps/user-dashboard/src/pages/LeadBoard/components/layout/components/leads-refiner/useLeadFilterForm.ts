import type { LeadStatusEnum } from '@esm-front/shared/enum';
import { leadStatusOptions } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAsString, useQueryStates } from 'nuqs';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import useUserStore from '../../../../../../store/useUserDataStore';
import cleanDynamicFieldFilters, {
	cleanLeadsRefinerPayload,
	createDynamicFieldDefaults,
} from './leadFilterUtilis';
import { type LeadFilterSchemaType, leadsRefinerSchema } from './schema';

export const useLeadFilterForm = (
	dynamicFields: DynamicFieldDefinitionControllerFindOneDtoType[] = [],
) => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const [queryParams] = useQueryStates({
		full_name: parseAsString,
		phone_number: parseAsString,
		to_date: parseAsString,
		from_date: parseAsString,
		lead_section_id: parseAsString,
		manager_id: parseAsString,
		status: parseAsString,
		lead_source_id: parseAsString,
		course_id: parseAsString,
	});

	const form = useForm<LeadFilterSchemaType>({
		resolver: zodResolver(leadsRefinerSchema(t)),
		defaultValues: {
			branch_id: userData?.active_branch_id,
			dynamic_field_filters: [],
		},
		mode: 'onChange',
	});

	const [resetKey, setResetKey] = useState(0);

	useEffect(() => {
		if (dynamicFields?.length > 0) {
			const currentFilters = form.getValues('dynamic_field_filters') || [];

			if (
				currentFilters.length !== dynamicFields.length ||
				!dynamicFields.every(
					(field, index) => currentFilters[index]?.field_id === field.id,
				)
			) {
				const newFilters = createDynamicFieldDefaults(dynamicFields);

				form.setValue('dynamic_field_filters', newFilters);
			}
		}
	}, [dynamicFields, form]);

	useEffect(() => {
		if (Object.keys(queryParams).length > 0) {
			form.reset({
				name: queryParams?.full_name || undefined,
				phone_number: queryParams?.phone_number || undefined,
				to_date: queryParams?.to_date ? new Date(queryParams.to_date) : undefined,
				lead_section_id: queryParams?.lead_section_id || undefined,
				manager_id: queryParams?.manager_id || undefined,
				status: queryParams?.status || undefined,
				lead_source_id: queryParams?.lead_source_id || undefined,
				course_id: queryParams?.course_id || undefined,
				from_date: queryParams?.from_date
					? new Date(queryParams.from_date)
					: undefined,
				branch_id: userData?.active_branch_id,
				dynamic_field_filters: createDynamicFieldDefaults(dynamicFields) || [],
			});
		}
	}, [queryParams, form, dynamicFields, userData?.active_branch_id]);

	const getResetValues = () => ({
		branch_id: userData?.active_branch_id,
		dynamic_field_filters:
			dynamicFields?.map((field) => ({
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
			})) || [],
	});

	const resetForm = () => {
		const resetValues = getResetValues();
		form.reset(resetValues);
		setResetKey((prev) => prev + 1);
		return resetValues;
	};

	const prepareFilterData = (data: LeadFilterSchemaType) => {
		return cleanLeadsRefinerPayload({
			...data,
			branch_id: userData?.active_branch_id,
			phone_number: data.phone_number === '' ? undefined : data.phone_number,
			dynamic_field_filters: cleanDynamicFieldFilters(data.dynamic_field_filters),
			course_id: data.course_id,
			from_date: data.from_date,
			to_date: data.to_date,
			manager_id: data.manager_id,
			status: data.status ? (data.status as LeadStatusEnum) : undefined,
		});
	};

	return {
		form,
		resetKey,
		setResetKey,
		getResetValues,
		resetForm,
		prepareFilterData,
		leadStatusOptions: leadStatusOptions(t),
	};
};
