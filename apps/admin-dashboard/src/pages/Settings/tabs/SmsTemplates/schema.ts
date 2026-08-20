import { SmsTemplateType } from '@esm-front/shared';
import z from 'zod';

const smsTemplatesRefinerSchema = () => {
	return z.object({
		sms_template_type: z.nativeEnum(SmsTemplateType),
	});
};

export default smsTemplatesRefinerSchema;

export type SmsTemplatesRefinerSchema = z.infer<
	ReturnType<typeof smsTemplatesRefinerSchema>
>;
