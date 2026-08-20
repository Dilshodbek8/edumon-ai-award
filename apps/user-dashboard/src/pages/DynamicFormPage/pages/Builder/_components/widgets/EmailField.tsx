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
	Switch,
	cn,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { t } from 'i18next';
import { MailIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import useDesigner from '../../_hooks/useDesigner';
import type {
	ElementsType,
	FormElement,
	FormElementInstance,
	SubmitFunction,
} from '../FormElements';

const type: ElementsType = 'EmailField';

const extraAttributes = {
	label: t('Elektron pochta maydoni'),
	helperText: t('Elektron pochta maydoni uchun tushuntirish matni'),
	required: false,
	placeHolder: 'example@domain.com',
};

const propertiesSchema = z.object({
	label: z.string().min(2).max(50),
	helperText: z.string().max(200),
	required: z.boolean().default(false),
	placeHolder: z.string().max(50),
});

export const EmailFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: MailIcon,
		label: t('Elektron pochta maydoni'),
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
			return (
				currentValue.length > 0 &&
				z.string().email().safeParse(currentValue).success
			);
		}

		return (
			currentValue.length === 0 ||
			z.string().email().safeParse(currentValue).success
		);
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
	const { label, required, placeHolder, helperText } = element.extraAttributes;
	return (
		<div className="flex w-full flex-col gap-2">
			<Label>
				{label}
				{required && <span className="text-red-500">{required && '*'}</span>}
			</Label>
			<Input
				readOnly
				disabled
				className="border bg-white border-grey-400"
				type="email"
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
	const [error, setError] = useState(false);
	const [value, setValue] = useState(defaultValue || '');

	useEffect(() => {
		setError(isInvalid === true);
	}, [isInvalid]);

	const { label, required, placeHolder, helperText } = element.extraAttributes;

	return (
		<div className="flex w-full flex-col gap-2">
			<Label className={cn(error && 'text-red-500')}>
				{label}
				{required && <span className="text-red-500">{required && '*'}</span>}
			</Label>
			<Input
				type="email"
				className="border bg-white border-grey-400"
				value={value}
				onChange={(e) => setValue(e.target.value)}
				onBlur={(e) => {
					if (!submitValue) return;
					const valid = EmailFieldFormElement.validate(element, e.target.value);
					setError(!valid);
					if (!valid) return;
					submitValue(element.id, e.target.value);
				}}
				placeholder={placeHolder}
			/>
			{helperText && (
				<p className={cn('text-xs text-muted-foreground', error && 'text-red-500')}>
					{helperText}
				</p>
			)}
		</div>
	);
}

type propertiesFormSchemaType = z.infer<typeof propertiesSchema>;
function PropertiesComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const element = elementInstance as CustomInstance;
	const { updateElement } = useDesigner();
	const { t } = useTranslation();
	const form = useForm<propertiesFormSchemaType>({
		resolver: zodResolver(propertiesSchema),
		mode: 'onBlur',
		defaultValues: {
			label: element.extraAttributes.label,
			helperText: element.extraAttributes.helperText,
			required: element.extraAttributes.required,
			placeHolder: element.extraAttributes.placeHolder,
		},
	});

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	function applyChanges(values: propertiesFormSchemaType) {
		const { label, helperText, placeHolder, required } = values;
		updateElement(element.id, {
			...element,
			extraAttributes: {
				label,
				helperText,
				placeHolder,
				required,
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
					name="label"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="email-field-label">{t('Maydon nomi')}</FormLabel>
							<FormControl>
								<Input
									className="border bg-white border-grey-400"
									id="email-field-label"
									{...field}
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
									}}
								/>
							</FormControl>
							<FormDescription>
								{t('Email kiritish uchun maydon nomi')}
								<br />
								{t("Maydon boshida ko'rsatiladi")}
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
							<FormLabel htmlFor="email-field-placeholder">
								{t("To'ldiruvchi")}
							</FormLabel>
							<FormControl>
								<Input
									className="border bg-white border-grey-400"
									id="email-field-placeholder"
									{...field}
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
									}}
								/>
							</FormControl>
							<FormDescription>{t('Masalan: example@domain.com')}</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="helperText"
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Tushuntirish')}</FormLabel>
							<FormControl>
								<Input
									{...field}
									className="border bg-white border-grey-400"
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
									}}
								/>
							</FormControl>
							<FormDescription>
								{t("Email formatiga ko'rsatma")} <br />
								{t("Tushuntirish maydon ostida ko'rsatiladi")}
							</FormDescription>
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
								<FormLabel htmlFor="required-email-field">
									{t('Majburiy maydon')}
								</FormLabel>
								<FormDescription className="text-muted-foreground">
									{t(
										"Agar bu funksiya yoqilgan bo'lsa, bu maydon to'ldirish uchun majburiy bo'ladi.",
									)}
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									id="required-email-field"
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
