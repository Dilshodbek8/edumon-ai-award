import {
	handleApiError,
	useFormControllerCreateFormSubmittion,
} from '@esm-front/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../store/useUserDataStore';
import {
	type FormAdditionalAttributes,
	type FormElementInstance,
	FormElements,
} from '../../Builder/_components/FormElements';
import { type FormStaticFieldsType, formSchema } from '../schema';

interface useValidateFormProps {
	readonly content: FormElementInstance[];
	readonly formId: string | null;
	readonly statisSubmissionFields: FormAdditionalAttributes;
}

export const useValidateForm = ({
	content = [],
	formId,
	statisSubmissionFields,
}: useValidateFormProps) => {
	const { t } = useTranslation();

	const courseSelectField = content.find(
		(field) => field.type === 'CourseSelectField',
	);

	const form = useForm<FormStaticFieldsType>({
		resolver: zodResolver(
			formSchema(
				t,
				courseSelectField?.extraAttributes?.required,
				courseSelectField?.extraAttributes?.switch as boolean,
			),
		),
		mode: 'onChange',
	});

	const formValues = useRef<{ [key: string]: string }>({});
	const formErrors = useRef<{ [key: string]: boolean }>({});
	const { userData } = useUserStore();
	const [activeBranchId] = useQueryState('activeBranchId', parseAsString);
	const [successfullySubmitted, setSuccessfullySubmitted] = useState(false);

	const postMutation = useFormControllerCreateFormSubmittion();
	const [renderKey, setRenderKey] = useState(Date.now());

	/**
	 * Validates the form by checking each field against its validation function.
	 */
	const validateForm = useCallback(() => {
		let isValid = true;
		content.forEach((field) => {
			const actualValue = formValues.current[field.id] || '';
			const valid = FormElements[field.type].validate(field, actualValue);
			if (!valid) {
				formErrors.current[field.id] = true;
				isValid = false;
			}
		});
		return isValid;
	}, [content]);

	/**
	 * Submit Form
	 */
	const submitForm = useCallback(async () => {
		if (!validateForm()) {
			setRenderKey(Date.now());
			toast.error(
				t(
					"Shaklni yuborishda xatolik yuz berdi bo'sh maydonlarini kiritishingiz kerak",
				),
			);
			return;
		}

		try {
			const staticValues = form.getValues();
			const cleanedPhoneNumber = staticValues.phone_number.replace(/[^0-9]/g, '');

			const rawCourseValue = staticValues.course_field_values;
			const courseFieldValue: string[] = Array.isArray(rawCourseValue)
				? rawCourseValue
				: typeof rawCourseValue === 'string' && rawCourseValue
					? [rawCourseValue]
					: [];

			const payload = {
				comment: staticValues.comment!,
				surname_field_value: staticValues.surname,
				course_field_value: courseFieldValue,
				branch_id: activeBranchId!,
				name_field_value: staticValues.name,
				phone_field_value: `+${cleanedPhoneNumber}`,
				form_id: `${formId}`,
				content: JSON.stringify([
					{
						dynamicFields: content,
						formValues: formValues.current,
					},
					{
						standardFields: {
							...statisSubmissionFields,
						},
					},
				]),
			};

			await postMutation.mutateAsync(
				{
					data: payload,
				},
				{
					onSuccess: () => {
						toast.success(t('Form Submitted Successfully'));
						setSuccessfullySubmitted(true);
						form.reset();
						formValues.current = {};
					},
					onError: (_error) => handleApiError(_error, t('Failed Form Submission')),
				},
			);
		} catch (error) {
			console.error(error);
		}
	}, [validateForm, form, userData, formId, postMutation, content]);

	/**
	 * Updates the value of a form field.
	 */
	const submitValue = useCallback((key: string, value: string) => {
		formValues.current[key] = value;
	}, []);

	/**
	 * Resets the form, updates the render key, and clears the form values and errors.
	 */
	const handleReset = useCallback(() => {
		form.reset();
		setRenderKey(Date.now());
		formErrors.current = {};
		formValues.current = {};
	}, [form]);

	return {
		formValues,
		formErrors,
		validateForm,
		submitForm,
		renderKey,
		handleReset,
		form,
		submitValue,
		setSuccessfullySubmitted,
		successfullySubmitted,
		isPending: postMutation.isPending,
	};
};
