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
	Label,
	Textarea,
} from '@esm-front/shared-ui';
import { WrapTextIcon } from 'lucide-react';

import type { TFunction } from 'i18next';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';

const type: ElementsType = 'ParagraphField';

const extraAttributes = {
	text: t('Paragraf ni kiriting'),
};

function propertiesSchema(t: TFunction) {
	return z.object({
		text: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Kamida 2 belgi'),
			})
			.max(500, {
				message: t('Ushbu maydon kamida 500 ta belgi'),
			}),
	});
}

export const ParagraphFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: WrapTextIcon,
		label: t('Paragraf maydoni'),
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
	const { text } = element.extraAttributes;
	return (
		<div className="flex w-full flex-col gap-2">
			<Label className="text-muted-foreground">Paragraph field</Label>
			<p className="max-w-xl truncate">{text}</p>
		</div>
	);
}

function FormComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const element = elementInstance as CustomInstance;

	const { text } = element.extraAttributes;
	return <p className="text-muted-foreground">{text}</p>;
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
			text: element.extraAttributes.text,
		},
	});

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	function applyChanges(values: propertiesFormSchemaType) {
		const { text } = values;
		updateElement(element.id, {
			...element,
			extraAttributes: {
				text,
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
					name="text"
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Matn')}</FormLabel>
							<FormControl>
								<Textarea
									rows={3}
									placeholder={t('Matn kiriting')}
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
			</form>
		</Form>
	);
}
