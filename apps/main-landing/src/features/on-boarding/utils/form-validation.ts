import { z, type ZodSchema, type ZodTypeAny } from 'zod';
import type { ValidationRule } from '../types/forms';
import { zodMappings, type ZodMethodType } from '../types/zod-mapping';

type FormFieldConfig = {
	name: string;
	validation: {
		type: ZodMethodType;
		rules: ValidationRule[];
		refine?: {
			condition: (value: unknown) => boolean;
			message: string;
		};
	};
};

type Shape = {
	[key: string]: ZodTypeAny;
};

export const generateZodSchema = (
	fields: FormFieldConfig[],
): ZodSchema<Shape> => {
	const shape: Shape = {};

	fields?.forEach((field) => {
		const zodMethod = zodMappings[field.validation.type];
		if (!zodMethod) {
			throw new Error(`Unsupported validation type: ${field.validation.type}`);
		}

		let schema: ZodTypeAny = zodMethod();
		field.validation.rules.forEach((rule) => {
			const method = rule.method as keyof typeof schema;
			if (typeof schema[method] === 'function') {
				schema = schema[method](...rule.params);
			} else {
				throw new Error(`Invalid method: ${rule.method}`);
			}
		});

		// Apply refine function if provided (corrected)
		if (field.validation.refine) {
			schema = schema.refine(field.validation.refine.condition, {
				message: field.validation.refine.message,
			});
		}

		shape[field.name] = schema;
	});

	return z.object(shape);
};

export type TMultiStepZodSchema = z.infer<ReturnType<typeof generateZodSchema>>;
