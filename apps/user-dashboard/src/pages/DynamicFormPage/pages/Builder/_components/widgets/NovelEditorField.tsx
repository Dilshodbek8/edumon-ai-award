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
	MinimalTiptapEditor,
	Switch,
	cn,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';

import type { TFunction } from 'i18next';
import { t } from 'i18next';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import icon from '../../../../../../assets/photo/novel-edit-icon.png';
import useUserStore from '../../../../../../store/useUserDataStore';
import useDesigner from '../../_hooks/useDesigner';
import type {
	ElementsType,
	FormElement,
	FormElementInstance,
	SubmitFunction,
} from '../FormElements';

const type: ElementsType = 'NovelEditorField';

const extraAttributes = {
	label: t('Matn muharriri'),
	helperText: t("Ko'rsatish matni"),
	required: false,
};

export const NovelEditorFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: () => {
			return (
				<picture>
					<source src={icon} type="image/png" />
					<img src={icon} alt="novel-icon" className="h-6 w-6" key="novel-icon" />
				</picture>
			);
		},
		label: t('Matn muharriri'),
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
				{required && <span className="text-red-500">*</span>}
			</Label>
			<Input readOnly disabled placeholder={placeHolder} />
			{helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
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
	});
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
	const { userData } = useUserStore();

	const [value] = useState(defaultValue || '');
	const { t } = useTranslation();
	const [error, setError] = useState(false);

	useEffect(() => {
		setError(isInvalid === true);
	}, [isInvalid]);

	const { label, required, helperText } = element.extraAttributes;

	return (
		<div className="flex w-full flex-col gap-2">
			<Label className={cn(error && 'text-red-500')}>
				{label}
				{required && <span className="text-red-500">*</span>}
			</Label>
			<div>
				<MinimalTiptapEditor
					value={value}
					onChange={(value) => {
						if (!submitValue) return;
						const valid = NovelEditorFieldFormElement.validate(
							element,
							value as string,
						);
						setError(!valid);
						if (!valid) return;
						submitValue(element.id, value as string);
					}}
					organizationId={userData?.active_org_id}
					className={cn('h-full min-h-56 w-full rounded-xl')}
					editorContentClassName="overflow-auto h-full flex grow"
					placeholder={t('Tavsifingizni shu yerda yozing...')}
					editable={true}
					editorClassName="focus:outline-none px-5 py-4 h-full grow"
				/>
			</div>
			{helperText && (
				<p className={cn('text-xs text-muted-foreground', error && 'text-red-500')}>
					{helperText}
				</p>
			)}
		</div>
	);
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
							<FormLabel>{t('Maydon nomi')}</FormLabel>
							<FormControl>
								<Input
									{...field}
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
									}}
								/>
							</FormControl>
							<FormDescription>
								{t('Maydon nomi uchun matn kiriting')} <br />
								{t(" U maydon boshida ko'rsatiladi")}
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
								<FormLabel htmlFor="required-novel">{t('Majburiy maydon')}</FormLabel>
								<FormDescription className="text-muted-foreground text-sm">
									{t("Bu amal belgilansa ushbu maydonni to'ldirish majburiy bo'ladi.")}
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									id="required-novel"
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
