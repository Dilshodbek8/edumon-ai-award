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
	Switch,
	cn,
} from '@esm-front/shared-ui';
import { t } from 'i18next';
import { ToggleLeftIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';

const type: ElementsType = 'SwitchField';

const extraAttributes = {
	label: t("O'chirish/Yoqish tugmasi (Switch)"),
	helperText: t("Ko'rsatma matni"),
	required: false,
};

const propertiesSchema = z.object({
	label: z.string().min(2).max(50),
	helperText: z.string().max(200),
	required: z.boolean().default(false),
});

export const SwitchFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: ToggleLeftIcon,
		label: t("O'chirish/Yoqish tugmasi (Switch)"),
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
			return currentValue === 'true';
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
	const id = `switch-${element.id}`;
	return (
		<div className="flex items-center gap-4">
			<Switch id={id} disabled />
			<div>
				<Label htmlFor={id}>
					{label}
					{required && <span className="text-red-500 ml-1">*</span>}
				</Label>
				{helperText && (
					<p className="text-xs text-muted-foreground">{helperText}</p>
				)}
			</div>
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
	const [value, setValue] = useState(defaultValue === 'true');
	const [error, setError] = useState(false);

	useEffect(() => {
		setError(isInvalid === true);
	}, [isInvalid]);

	const { label, required, helperText } = element.extraAttributes;
	const id = `switch-${element.id}`;

	return (
		<div className="flex items-center gap-4">
			<Switch
				id={id}
				checked={value}
				onCheckedChange={(checked) => {
					const val = checked === true;
					setValue(val);
					if (!submitValue) return;
					const stringValue = val ? 'true' : 'false';
					const valid = SwitchFieldFormElement.validate(element, stringValue);
					setError(!valid);
					submitValue(element.id, stringValue);
				}}
				className={cn(error && 'border-destructive')}
			/>
			<div>
				<Label htmlFor={id} className={cn(error && 'text-red-500')}>
					{label}
					{required && <span className="text-red-500 ml-1">*</span>}
				</Label>
				{helperText && (
					<p
						className={cn('text-xs text-muted-foreground', error && 'text-red-500')}
					>
						{helperText}
					</p>
				)}
			</div>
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
				onSubmit={(e) => e.preventDefault()}
				className="space-y-3"
			>
				<FormField
					control={form.control}
					name="label"
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Maydon nomi')}</FormLabel>
							<FormControl>
								<Input
									{...field}
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
									}}
								/>
							</FormControl>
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
								<FormLabel>{t('Majburiy maydon')}</FormLabel>
								<FormDescription>
									{t('Bu amal ushbu maydonni majburiy qiladi')}
								</FormDescription>
							</div>
							<FormControl>
								<Switch checked={field.value} onCheckedChange={field.onChange} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</form>
		</Form>
	);
}
