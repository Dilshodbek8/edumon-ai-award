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
	Button,
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	Label,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	Separator,
	Switch,
	cn,
} from '@esm-front/shared-ui';
import { toCamelCase } from '@esm-front/shared/utils';
import { t } from 'i18next';
import { ChevronDown, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useDesigner from '../../_hooks/useDesigner';
const type: ElementsType = 'SelectField';

const extraAttributes = {
	label: t('Tanlash maydoni'),
	helperText: t('Iltimos, mos variantni tanlang'),
	required: false,
	placeHolder: t('Iltimos, birini tanlang'),
	options: [],
};

const propertiesSchema = z.object({
	label: z.string().min(2).max(50),
	helperText: z.string().max(200),
	required: z.boolean().default(false),
	placeHolder: z.string().max(50),
	options: z.array(z.string()).default([]),
});

export const SelectFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: ChevronDown,
		label: t('Tanlash maydoni'),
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
			<Select>
				<SelectTrigger className="w-full">
					<SelectValue placeholder={placeHolder} />
				</SelectTrigger>
			</Select>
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

	const { label, required, placeHolder, helperText, options } =
		element.extraAttributes;

	return (
		<div className="flex w-full flex-col gap-2">
			<Label className={cn(error && 'text-red-500')}>
				{label}
				{required && <span className="text-red-500">{required && '*'}</span>}
			</Label>
			<Select
				defaultValue={value}
				onValueChange={(value) => {
					setValue(value);
					if (!submitValue) return;
					const valid = SelectFieldFormElement.validate(element, value);
					setError(!valid);
					submitValue(element.id, value);
				}}
			>
				<SelectTrigger className={cn('w-full', error && 'border-destructive')}>
					<SelectValue placeholder={placeHolder} className="font-medium" />
				</SelectTrigger>
				<SelectContent>
					{options.map((option) => (
						<SelectItem key={option} value={toCamelCase(option)}>
							{option}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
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
	const { t } = useTranslation();
	const element = elementInstance as CustomInstance;
	const { updateElement, setSelectedElement } = useDesigner();
	const form = useForm<propertiesFormSchemaType>({
		resolver: zodResolver(propertiesSchema),
		mode: 'onSubmit',
		defaultValues: {
			label: element.extraAttributes.label,
			helperText: element.extraAttributes.helperText,
			required: element.extraAttributes.required,
			placeHolder: element.extraAttributes.placeHolder,
			options: element.extraAttributes.options,
		},
	});

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	function applyChanges(values: propertiesFormSchemaType) {
		const { label, helperText, placeHolder, required, options } = values;
		updateElement(element.id, {
			...element,
			extraAttributes: {
				label,
				helperText,
				placeHolder,
				required,
				options,
			},
		});

		toast.success('Successfully saved');

		setSelectedElement(null);
	}

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(applyChanges)} className="space-y-3">
				<FormField
					control={form.control}
					name="label"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="select-field-label">{t('Maydon nomi')} </FormLabel>
							<FormControl>
								<Input
									id="select-field-label"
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
							<FormLabel htmlFor="select-field-placeholder">
								{t("To'ldiruvchi matn")}
							</FormLabel>
							<FormControl>
								<Input
									id="select-field-placeholder"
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
				<Separator />
				<FormField
					control={form.control}
					name="options"
					render={({ field }) => (
						<FormItem>
							<div className="flex items-center justify-between">
								<FormLabel>{t('Variantlar')}</FormLabel>
								<Button
									className="gap-2"
									size="sm"
									onClick={(e) => {
										e.preventDefault();
										form.setValue('options', field.value.concat(t('Yangi variant')));
									}}
								>
									<Plus />
									{t('Yangi variant')}
								</Button>
							</div>
							<div className="flex flex-col gap-2">
								{form.watch('options').map((option, index) => (
									<div
										key={`${option + index}`}
										className="my-2 flex items-center justify-between gap-1"
									>
										<Input
											value={option}
											onChange={(e) => {
												field.value[index] = e.target.value;
												field.onChange(field.value);
											}}
											autoFocus
										/>
										<Button
											variant="outline"
											size={'icon'}
											onClick={(e) => {
												e.preventDefault();
												const newOptions = [...field.value];
												newOptions.splice(index, 1);
												field.onChange(newOptions);
											}}
										>
											<X className="h-5 w-5" />
										</Button>
									</div>
								))}
							</div>
							<FormMessage />
						</FormItem>
					)}
				/>
				<Separator />
				<FormField
					control={form.control}
					name="required"
					render={({ field }) => (
						<FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="space-y-1.5">
								<FormLabel htmlFor="required-select-field">
									{t('Majburiy maydon')}
								</FormLabel>
								<FormDescription className="text-muted-foreground">
									{t("Bu amal belgilansa ushbu maydonni to'ldirish majburiy bo'ladi.")}
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									id="required-select-field"
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<Separator />
				<Button className="w-full" type="submit">
					{t('Saqlash')}
				</Button>
			</form>
		</Form>
	);
}
