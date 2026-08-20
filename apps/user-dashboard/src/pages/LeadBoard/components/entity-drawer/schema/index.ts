import { ParentType } from '@esm-front/shared';
import { LeadStatusEnum } from '@esm-front/shared/enum';
import { checkEmailIsValid } from '@esm-front/shared/utils';
import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';

export const relationsSchema = (t: TFunction) => {
	return z.object({
		name: z.string().refine((data) => data.trim() !== '', {
			message: t("Ma'lumot toʻgʻri formatda kiritilishi kerak"),
		}),
		surname: z.string().refine((data) => data.trim() !== '', {
			message: t("Ma'lumot toʻgʻri formatda kiritilishi kerak"),
		}),
		phone_number: z.string().refine((data) => isValidPhoneNumber(data), {
			message: t("Telefon raqami noto'g'ri"),
		}),
		type: z.nativeEnum(ParentType, { required_error: t('Majburiy maydon') }),
		leads_id: z.string().optional().nullable(),
	});
};

export const entExternalFormSchema = (
	t: TFunction,
	dynamicFieldDefinitions: Array<DynamicFieldDefinitionControllerFindOneDtoType>,
) => {
	return z.object({
		telegram_username: z.string().optional().nullable(),
		email: z
			.string()
			.optional()
			.nullable()
			.refine((email) => (email ? checkEmailIsValid(email) : true), {
				message: t("Email noto'g'ri"),
			}),
		relations: z.array(relationsSchema(t)).optional(),
		surname: z
			.string()
			.min(1, t('Familiyani kiritish majburiy'))
			.refine((data) => data.trim() !== '', {
				message: t("Ma'lumot to'g'ri formatda kiritilishi kerak"),
			}),
		status: z.nativeEnum(LeadStatusEnum).optional(),
		name: z
			.string({ required_error: t('Ism kiritish majburiy') })
			.min(1, t('Ismni kiritish majburiy'))
			.refine((data) => data.trim() !== '', {
				message: t("Ma'lumot to'g'ri formatda kiritilishi kerak"),
			}),
		phone_number: z.string().refine((data) => isValidPhoneNumber(data), {
			message: t("Telefon raqami noto'g'ri"),
		}),
		lead_source_id: z.string().optional().nullable(),
		content: z.string().optional().nullable(),
		gender: z.number().optional().nullable(),
		birth_day: z.date().optional().nullable(),
		course_id: z.string().optional().nullable(),
		manager_id: z.string()?.optional().nullable(),
		dynamic_values: z
			.array(
				z.object({
					string_value: z.string().optional().nullable(),
					number_value: z.number().optional().nullable(),
					date_value: z.date().optional().nullable(),
					options: z.array(z.string()).optional().nullable(),
					boolean_value: z.boolean().optional().nullable(),
					field_id: z.string().optional().nullable(),
				}),
			)
			.refine(
				(dynamicValues) => {
					return dynamicValues.every((value, index) => {
						const fieldDef = dynamicFieldDefinitions[index];
						if (!fieldDef?.required) return true;

						return (
							!!value.string_value?.trim() ||
							(value.number_value !== null && value.number_value !== undefined) ||
							(value.date_value !== null && value.date_value !== undefined) ||
							(value.options && value.options.length > 0) ||
							(value.boolean_value !== null && value.boolean_value !== undefined)
						);
					});
				},
				{
					message: t("Majburiy maydonlarni to'ldirish kerak"),
				},
			),
	});
};

export function sendLeadSMSSchema(t: TFunction) {
	return z.object({
		message: z.string({ required_error: t('Xabar kiriting') }).min(2, {
			message: t('Xabar minimal 2ta belgi'),
		}),
	});
}

export type EntityExternalFormSchema = z.infer<
	ReturnType<typeof entExternalFormSchema>
>;

export type SendLeadSmsSchema = z.infer<ReturnType<typeof sendLeadSMSSchema>>;
