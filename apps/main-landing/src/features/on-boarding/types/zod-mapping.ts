import { z, type ZodTypeAny } from 'zod';

export type ZodMethodType = 'string' | 'number' | 'boolean' | 'date';

export type ZodMappings = {
	[key in ZodMethodType]: () => ZodTypeAny;
};

export const zodMappings: ZodMappings = {
	string: () => z.string(),
	number: () => z.number(),
	boolean: () => z.boolean(),
	date: () => z.date(),
};
