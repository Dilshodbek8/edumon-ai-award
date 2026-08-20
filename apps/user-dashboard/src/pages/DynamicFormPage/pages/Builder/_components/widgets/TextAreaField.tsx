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
	Switch,
	Textarea,
	cn,
} from '@esm-front/shared-ui';
import type { TFunction } from 'i18next';
import { t } from 'i18next';
import { ScalingIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';

const type: ElementsType = 'TextAreaField';

const extraAttributes = {
	label: t('Keng matn maydoni'),
	helperText: t("Ko'rsatish matni"),
	required: false,
	placeHolder: t('Qiymat kiriting...'),
	rows: 3,
};

export const TextAreaFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: ScalingIcon,
		label: t('Keng matn maydoni'),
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
	const { label, required, placeHolder, helperText, rows } =
		element.extraAttributes;
	return (
		<div className="flex h-full w-full flex-col gap-2">
			<Label>
				{label}
				{required && <span className="text-red-500">{required && '*'}</span>}
			</Label>
			<Textarea
				readOnly
				rows={rows}
				disabled
				className="min-h-[4vh] w-full"
				placeholder={placeHolder}
			/>
			{helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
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
	const element = elementInstance as CustomInstance;

	const [value, setValue] = useState(defaultValue || '');
	const [error, setError] = useState(false);

	useEffect(() => {
		setError(isInvalid === true);
	}, [isInvalid]);

	const { label, required, placeHolder, helperText, rows } =
		element.extraAttributes;
	return (
		<div className="flex w-full flex-col gap-2">
			<Label className={cn(error && 'text-red-500')}>
				{label}
				{required && <span className="text-red-500">{required && '*'}</span>}
			</Label>
			<Textarea
				className={cn(error && 'border-destructive')}
				rows={rows}
				placeholder={placeHolder}
				onChange={(e) => setValue(e.target.value)}
				onBlur={(e) => {
					if (!submitValue) return;
					const valid = TextAreaFormElement.validate(element, e.target.value);
					setError(!valid);
					if (!valid) return;
					submitValue(element.id, e.target.value);
				}}
				value={value}
			/>
			{helperText && (
				<p className={cn('text-xs text-muted-foreground', error && 'text-red-500')}>
					{helperText}
				</p>
			)}
		</div>
	);
}

function propertiesSchema(t: TFunction) {
	return z.object({
		label: z
			.string()
			.min(2, { message: t('Kamida 2 ta belgi') })
			.max(50, { message: t('Maksimal 50 ta belgi') }),
		helperText: z.string().max(200).optional(),
		required: z.boolean().default(false),
		placeHolder: z.string().max(50).optional(),
		rows: z.number().min(1).max(10).default(4),
	});
}

type propertiesFormSchemaType = z.infer<ReturnType<typeof propertiesSchema>>;

function PropertiesComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const element = elementInstance as CustomInstance;
	const { updateElement } = useDesigner();
	const { t } = useTranslation();

	const form = useForm<propertiesFormSchemaType>({
		resolver: zodResolver(propertiesSchema(t)),
		mode: 'onBlur',
		defaultValues: {
			label: element.extraAttributes.label,
			helperText: element.extraAttributes.helperText,
			required: element.extraAttributes.required,
			placeHolder: element.extraAttributes.placeHolder,
			rows: element.extraAttributes.rows,
		},
	});

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	function applyChanges(values: propertiesFormSchemaType) {
		const { label, helperText, placeHolder, required, rows } = values;
		updateElement(element.id, {
			...element,
			extraAttributes: {
				label,
				helperText,
				placeHolder,
				required,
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
				className="space-y-4"
			>
				<FormField
					control={form.control}
					name="label"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="label-textarea-field">{t('Maydon nomi')}</FormLabel>
							<FormControl>
								<Input
									{...field}
									id="label-textarea-field"
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
									}}
								/>
							</FormControl>
							<FormDescription>
								{t('Maydon nomi uchun matn kiriting')} <br />
								{t("U maydon boshida ko'rsatiladi")}
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="placeHolder"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="placeholder-textarea-field">
								{t("To'ldiruvchi matn")}
							</FormLabel>
							<FormControl>
								<Input
									{...field}
									id="placeholder-textarea-field"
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
					name="helperText"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="helper-textarea-field">
								{t('Tushuntirish matni')}
							</FormLabel>
							<FormControl>
								<Input
									{...field}
									id="helper-textarea-field"
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
									}}
								/>
							</FormControl>
							<FormDescription>
								{t('Maydonning yordamchi matni.')} <br />
								{t("U maydon ostida ko'rsatiladi")}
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
							<FormLabel htmlFor="rows-textarea-field">
								{t('Uzunligi')} {form.watch('rows')}
							</FormLabel>
							<FormControl>
								<Slider
									defaultValue={[field.value]}
									min={1}
									id="rows-textarea-field"
									max={10}
									step={1}
									onValueChange={(value) => {
										field.onChange(value[0]);
									}}
								/>
							</FormControl>
							<FormDescription>{t('Maydon uzunligini belgilang')}</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="required"
					render={({ field }) => (
						<FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="space-y-1.5">
								<FormLabel htmlFor="required-text-area">
									{t('Majburiy maydon')}
								</FormLabel>
								<FormDescription className="text-muted-foreground text-sm">
									{t("Bu amal belgilansa ushbu maydonni to'ldirish majburiy bo'ladi.")}
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									id="required-text-area"
									checked={field.value}
									onCheckedChange={field.onChange}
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
