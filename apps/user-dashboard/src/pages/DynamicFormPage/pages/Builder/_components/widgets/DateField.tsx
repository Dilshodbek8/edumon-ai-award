import {
	Button,
	DatePicker,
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
import { formatDateLocal } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { t } from 'i18next';
import { CalendarIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { type Control, type FieldValues, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import useDesigner from '../../_hooks/useDesigner';
import type {
	ElementsType,
	FormElement,
	FormElementInstance,
	SubmitFunction,
} from '../FormElements';

const type: ElementsType = 'DateField';

const extraAttributes = {
	label: t('Sana maydoni'),
	helperText: t('Sanani belgilang'),
	required: false,
};

const propertiesSchema = z.object({
	label: z.string().min(2).max(50),
	helperText: z.string().max(200),
	required: z.boolean().default(false),
});

export const DateFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: CalendarIcon,
		label: t('Sana maydoni'),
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
	const { label, required, helperText } = element.extraAttributes;
	return (
		<div className="flex w-full flex-col gap-2">
			<Label>
				{label}
				{required && <span className="text-red-500">{required && '*'}</span>}
			</Label>
			<Button
				variant="outline"
				className="w-full justify-start text-left font-normal hover:bg-white"
			>
				<CalendarIcon className="mr-1 h-4 w-4" />
				<span>Sanani belgilang</span>
			</Button>
			{helperText && (
				<p className="truncate text-xs text-muted-foreground">{helperText}</p>
			)}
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
	form?: Control<FieldValues, unknown>;
}) {
	const element = elementInstance as CustomInstance;
	const [date, setDate] = useState<Date | null | undefined>(
		defaultValue ? new Date(defaultValue) : null,
	);

	const [error, setError] = useState(false);

	useEffect(() => {
		setError(isInvalid === true);
	}, [isInvalid]);

	const { label, required, helperText } = element.extraAttributes;

	return (
		<div className="flex w-full flex-col gap-2">
			<Label className={cn(error && 'text-red-500')}>
				{label}
				{required && <span className="text-red-500">{required && '*'}</span>}
			</Label>

			<DatePicker
				selected={date as Date}
				onSelect={(date) => {
					setDate(date!);
					if (!submitValue) return;
					const value = formatDateLocal(date!);
					const valid = DateFieldFormElement.validate(element, value);
					setError(!valid);
					submitValue(element.id, value);
				}}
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
		},
	});

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	function applyChanges(values: propertiesFormSchemaType) {
		const { label, helperText, required } = values;
		updateElement(element.id, {
			...element,
			extraAttributes: {
				label,
				helperText,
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
							<FormLabel htmlFor="label-date-field">{t('Maydon nomi')}</FormLabel>
							<FormControl>
								<Input
									{...field}
									id="label-date-field"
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
					name="helperText"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="helper-date-field">
								{t('Tushuntirish matni')}
							</FormLabel>
							<FormControl>
								<Input
									{...field}
									id="helper-date-field"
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
								<FormLabel htmlFor="required-date-field">
									{t('Majburiy maydon')}
								</FormLabel>
								<FormDescription className="text-muted-foreground text-sm">
									{t("Bu amal belgilansa ushbu maydonni to'ldirish majburiy bo'ladi.")}
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									id="required-date-field"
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
