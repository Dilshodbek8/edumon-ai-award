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
import { FileDigitIcon } from 'lucide-react';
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

const type: ElementsType = 'NumberField';

const extraAttributes = {
	label: t('Son maydoni'),
	helperText: t('Son maydoni uchun tushuntirish matni'),
	required: false,
	placeHolder: '0',
};

const propertiesSchema = z.object({
	label: z.string().min(2).max(50),
	helperText: z.string().max(200),
	required: z.boolean().default(false),
	placeHolder: z.string().max(50),
});

export const NumberFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: FileDigitIcon,
		label: t('Son maydoni'),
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
	const { label, required, placeHolder, helperText } = element.extraAttributes;
	return (
		<div className="flex w-full flex-col gap-2">
			<Label>
				{label}
				{required && <span className="text-red-500">{required && '*'}</span>}
			</Label>
			<Input readOnly disabled type="number" placeholder={placeHolder} />
			{helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
		</div>
	);
}

function FormComponent({
	elementInstance,
	submitValue,
	isInvalid,
}: {
	elementInstance: FormElementInstance;
	submitValue?: SubmitFunction;
	isInvalid?: boolean;
	defaultValue?: string;
}) {
	const element = elementInstance as CustomInstance;
	const [error, setError] = useState(false);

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
				type="number"
				onBlur={(e) => {
					if (!submitValue) return;
					const valid = NumberFieldFormElement.validate(element, e.target.value);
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
							<FormLabel htmlFor="number-field-label">{t('Maydon nomi')}</FormLabel>
							<FormControl>
								<Input
									id="number-field-label"
									{...field}
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
									}}
								/>
							</FormControl>
							<FormDescription>
								{t('Maydon nomi uchun matn kiriting')}
								<br />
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
							<FormLabel htmlFor="number-field-placeholder">
								{t("To'ldiruvchi matn")}
							</FormLabel>
							<FormControl>
								<Input
									id="number-field-placeholder"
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
					name="helperText"
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Tushuntirish matni')}</FormLabel>
							<FormControl>
								<Input
									{...field}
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
					name="required"
					render={({ field }) => (
						<FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="space-y-1.5">
								<FormLabel htmlFor="required-number-field">
									{t('Majburiy maydon')}
								</FormLabel>
								<FormDescription className="text-muted-foreground">
									{t("Bu amal belgilansa ushbu maydonni to'ldirish majburiy bo'ladi.")}
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									id="required-number-field"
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
