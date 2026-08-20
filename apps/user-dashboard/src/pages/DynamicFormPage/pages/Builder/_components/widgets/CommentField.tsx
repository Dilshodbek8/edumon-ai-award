import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type {
	ElementsType,
	FormElement,
	FormElementInstance,
	SubmitFunction,
} from '../FormElements';

import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	Label,
	Slider,
	Textarea,
	cn,
} from '@esm-front/shared-ui';
import { t } from 'i18next';
import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';

const type: ElementsType = 'StandardCommentField';

const extraAttributes = {
	placeHolder: t('Izohingizni kiriting...'),
	rows: 3,
};

const propertiesSchema = z.object({
	placeHolder: z.string().max(50),
	rows: z.number().min(1).max(10),
});

export const CommentFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: MessageCircle,
		label: t('Izoh maydoni'),
	},
	designerComponent: DesignerComponent,
	formComponent: FormComponent,
	propertiesComponent: PropertiesComponent,

	validate: (
		formElement: FormElementInstance,
		currentValue: string,
	): boolean => {
		const element = formElement as CustomInstance;
		if (element.extraAttributes.required) {
			return currentValue.length > 0;
		}

		return true;
	},
};

type CustomInstance = FormElementInstance & {
	extraAttributes: typeof extraAttributes;
};

function DesignerComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const element = elementInstance as CustomInstance;
	const { placeHolder } = element.extraAttributes;
	return (
		<div className="flex h-full w-full flex-col gap-2">
			<Label>Comment</Label>
			<Textarea
				readOnly
				disabled
				className="min-h-[8vh] w-full"
				placeholder={placeHolder}
			/>
		</div>
	);
}

function FormComponent({
	elementInstance,
	submitValue,
	isInvalid,
	defaultValue,
}: {
	elementInstance: FormElementInstance;
	submitValue?: SubmitFunction;
	isInvalid?: boolean;
	defaultValue?: string;
}) {
	const { t } = useTranslation();
	const element = elementInstance as CustomInstance;

	const [value, setValue] = useState(defaultValue || '');
	const [error, setError] = useState(false);

	useEffect(() => {
		setError(isInvalid === true);
	}, [isInvalid]);

	const { placeHolder, rows } = element.extraAttributes;
	return (
		<div className="flex w-full flex-col gap-2">
			<Label className={cn(error && 'text-red-500')}>{t('Izoh')}</Label>
			<Textarea
				className={cn(error && 'border-destructive')}
				rows={rows}
				placeholder={placeHolder}
				onChange={(e) => setValue(e.target.value)}
				onBlur={(e) => {
					if (!submitValue) return;
					const valid = CommentFieldFormElement.validate(element, e.target.value);
					setError(!valid);
					if (!valid) return;
					submitValue(element.id, e.target.value);
				}}
				value={value}
			/>
		</div>
	);
}

type propertiesFormSchemaType = z.infer<typeof propertiesSchema>;

function PropertiesComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const { t } = useTranslation();
	const element = elementInstance as CustomInstance;
	const { updateElement } = useDesigner();
	const form = useForm<propertiesFormSchemaType>({
		resolver: zodResolver(propertiesSchema),
		mode: 'onBlur',
		defaultValues: {
			placeHolder: element.extraAttributes.placeHolder,
			rows: element.extraAttributes.rows,
		},
	});

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	function applyChanges(values: propertiesFormSchemaType) {
		const { placeHolder, rows } = values;
		updateElement(element.id, {
			...element,
			extraAttributes: {
				placeHolder,
				rows,
			},
		});
	}

	return (
		<Form {...form}>
			<form
				onBlur={form.handleSubmit(applyChanges)}
				onSubmit={(e) => {
					e.preventDefault();
				}}
				className="space-y-3"
			>
				<FormField
					control={form.control}
					name="placeHolder"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="comment-field-placeholder">
								{t("To'ldiruvchi matn")}
							</FormLabel>
							<FormControl>
								<Input
									id="comment-field-placeholder"
									{...field}
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
									}}
								/>
							</FormControl>
							<FormDescription>
								{t("To'ldiruvchi matn namunasini kiriting")}
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="rows"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="comment-field-rows">
								{t('Uzunligi')} {form.watch('rows')}
							</FormLabel>
							<FormControl>
								<Slider
									id="comment-field-rows"
									defaultValue={[field.value]}
									min={1}
									max={10}
									step={1}
									onValueChange={(value) => {
										field.onChange(value[0]);
									}}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</form>
		</Form>
	);
}
