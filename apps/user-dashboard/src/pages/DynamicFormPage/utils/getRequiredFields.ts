import type { ZodObject, ZodRawShape } from 'zod';

export function getRequiredFields(schema: ZodObject<ZodRawShape>): string[] {
	const requiredFields: string[] = [];

	for (const key in schema.shape) {
		const field = schema.shape[key];
		if (field._def.isOptional === undefined) {
			requiredFields.push(key);
		}
	}

	return requiredFields;
}
