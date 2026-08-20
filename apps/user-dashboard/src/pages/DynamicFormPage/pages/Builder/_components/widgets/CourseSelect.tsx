import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useCourseControllerGetResource } from '@esm-front/shared';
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
	ReactSelect,
	Select,
	SelectTrigger,
	SelectValue,
	Switch,
	cn,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { TCourse } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { t } from 'i18next';
import { School } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { z } from 'zod';
import useUserStore from '../../../../../../store/useUserDataStore';
import useDesigner from '../../_hooks/useDesigner';
import type {
	ElementsType,
	FormElement,
	FormElementInstance,
	SubmitFunction,
} from '../FormElements';

const type: ElementsType = 'CourseSelectField';

const extraAttributes = {
	switch: false,
	label: t('Kursni tanlang'),
	helperText: t('Mavjud kurslardan tanlang'),
	placeholder: t('Kursni tanlang'),
	required: false,
};

export const CourseSelectFieldElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: School,
		label: t('Kurs maydoni'),
	},
	designerComponent: DesignerComponent,
	formComponent: FormComponent,
	propertiesComponent: PropertiesComponent,
	validate: () => true,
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
	const { label, helperText, placeholder, required } = element.extraAttributes;
	return (
		<div className="flex w-full flex-col gap-2">
			<div className="grid gap-1.5 leading-none">
				<Label>
					{label}
					{required && <span className="text-red-500">*</span>}
				</Label>

				<Select>
					<SelectTrigger>
						<SelectValue placeholder={placeholder} />
					</SelectTrigger>
				</Select>
			</div>

			{helperText && (
				<p className={cn('text-xs text-muted-foreground')}>{helperText}</p>
			)}
		</div>
	);
}

function FormComponent({
	elementInstance,
	submitValue,
}: {
	elementInstance: FormElementInstance;
	submitValue?: SubmitFunction;
}) {
	const { userData } = useUserStore();
	const element = elementInstance as CustomInstance;

	// API
	const { data, isLoading } = useCourseControllerGetResource<
		APIResponse<TCourse>
	>({
		branch_id: userData?.active_branch_id as string,
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
	});

	const courseOptions = useCreateSelectOptions(data?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<>
			{element.extraAttributes.label && (
				<FormLabel isRequired={element.extraAttributes.required}>
					{element.extraAttributes.label}
				</FormLabel>
			)}
			<ReactSelect
				isMulti={element.extraAttributes.switch}
				isLoading={isLoading}
				isClearable={false}
				isSearchable={true}
				placeholder={element.extraAttributes.placeholder}
				options={courseOptions}
				onChange={(value) => {
					if (!submitValue) return;
					submitValue(element.id, value as string);
				}}
			/>
		</>
	);
}

const propertiesSchema = z.object({
	switch: z.boolean(),
	placeholder: z.string(),
	label: z.string().min(2).max(50),
	helperText: z.string().max(200),
	required: z.boolean().default(false),
});

type propertiesFormSchemaType = z.infer<typeof propertiesSchema>;

function PropertiesComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const element = elementInstance as CustomInstance;
	const { updateElement, setSelectedElement } = useDesigner();

	const form = useForm<propertiesFormSchemaType>({
		resolver: zodResolver(propertiesSchema),
	});

	function applyChanges(values: propertiesFormSchemaType) {
		updateElement(element.id, {
			...element,
			extraAttributes: {
				switch: values.switch,
				placeholder: values.placeholder,
				label: values.label,
				helperText: values.helperText,
				required: values.required,
			},
		});

		toast.success('Successfully saved');
		setSelectedElement(null);
	}

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	const { t } = useTranslation();

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(applyChanges)}
				className="no-scrollbar w-full space-y-6 "
			>
				<div className="space-y-5">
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
										placeholder="Enter course field label"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="placeholder"
						render={({ field }) => (
							<FormItem className="relative flex flex-col gap-2">
								<div className="space-y-1.5">
									<FormLabel htmlFor="course-select-field-placeholder">
										{t("To'ldiruvchi matn")}
									</FormLabel>
									<FormDescription>
										{t("Kurslarni to'ldiruvchi matnni moslashtiring")}
									</FormDescription>
								</div>
								<FormControl>
									<Input
										id="course-select-field-placeholder"
										placeholder={t('Kurslarni tanlang')}
										{...field}
									/>
								</FormControl>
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
						name="switch"
						render={({ field }) => (
							<FormItem className="flex items-center justify-between gap-2 rounded-lg border p-2">
								<div className="space-y-1.5">
									<FormLabel htmlFor="enable-multi-select">
										{t('Bir dan ortiq tanlovlar qilish')}
									</FormLabel>
									<FormDescription className="text-muted-foreground text-sm">
										{t(
											"Agar ushbu maydonni tanlasangiz, unga bir nechta ma'lumot kiritishingiz mumkin.",
										)}
									</FormDescription>
								</div>
								<FormControl>
									<Switch
										id="enable-multi-select"
										onCheckedChange={field.onChange}
										checked={field.value}
									/>
								</FormControl>
							</FormItem>
						)}
					/>

					<div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
						<div className="space-y-1.5">
							<Label htmlFor="required-course-select-field">
								{t('Majburiy maydon')}
							</Label>
							<p className="text-muted-foreground text-sm">
								{t('Bu amal ushbu maydonni majburiy qiladi')}
							</p>
						</div>
						<FormField
							name="required"
							control={form.control}
							render={({ field }) => (
								<FormControl>
									<Switch
										id="required-course-select-field"
										onCheckedChange={field.onChange}
										checked={field.value}
									/>
								</FormControl>
							)}
						/>
					</div>
				</div>
				<Button className="w-full" size="md">
					{t('Saqlash')}
				</Button>
			</form>
		</Form>
	);
}
