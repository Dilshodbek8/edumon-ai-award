import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type {
	ElementsType,
	FormElement,
	FormElementInstance,
} from '../FormElements';

import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	Label,
} from '@esm-front/shared-ui';
import type { TFunction } from 'i18next';
import { t } from 'i18next';
import { Heading2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';
const type: ElementsType = 'SubTitleField';

const extraAttributes = {
	title: t('Sarlavha maydoni'),
};

const propertiesSchema = (t: TFunction) => {
	return z.object({
		title: z
			.string()
			.min(2, { message: t('Kamida 2 ta belgi') })
			.max(50, { message: t('Maksimal 50 ta belgi') }),
	});
};

export const SubTitleFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: Heading2,
		label: t('Sarlavha maydoni'),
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
	const { title } = element.extraAttributes;
	return (
		<div className="flex w-full flex-col gap-2">
			<Label className="text-muted-foreground">
				{t('Sarlavha maydoni (katta)')}
			</Label>
			<p className="text-lg">{title}</p>
		</div>
	);
}

function FormComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const element = elementInstance as CustomInstance;

	const { title } = element.extraAttributes;
	return <p className="text-lg">{title}</p>;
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
			title: element.extraAttributes.title,
		},
	});

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	function applyChanges(values: propertiesFormSchemaType) {
		const { title } = values;
		updateElement(element.id, {
			...element,
			extraAttributes: {
				title,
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
					name="title"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="subtitle">{t('Tag sarlavha')}</FormLabel>
							<FormControl>
								<Input
									{...field}
									id="subtitle"
									onKeyDown={(e) => {
										if (e.key === 'Enter') e.currentTarget.blur();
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
