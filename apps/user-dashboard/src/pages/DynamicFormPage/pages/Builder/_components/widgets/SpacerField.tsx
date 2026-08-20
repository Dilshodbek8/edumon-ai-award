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
	Slider,
} from '@esm-front/shared-ui';
import {
	LucideSeparatorHorizontal,
	SeparatorHorizontalIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';

const type: ElementsType = 'SpacerField';

const extraAttributes = {
	height: 20, // px
};

const propertiesSchema = z.object({
	height: z.number().min(5).max(200),
});

export const SpacerFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
		extraAttributes,
	}),
	designerBtnElement: {
		icon: SeparatorHorizontalIcon,
		label: 'Spacer field',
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
	const { height } = element.extraAttributes;
	return (
		<div className="flex w-full flex-col items-center gap-2">
			<Label className="text-muted-foreground">Spacer field: {height}px</Label>
			<LucideSeparatorHorizontal className="h-8 w-8" />
		</div>
	);
}

function FormComponent({
	elementInstance,
}: {
	elementInstance: FormElementInstance;
}) {
	const element = elementInstance as CustomInstance;

	const { height } = element.extraAttributes;
	return <div style={{ height, width: '100%' }} />;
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
			height: element.extraAttributes.height,
		},
	});

	useEffect(() => {
		form.reset(element.extraAttributes);
	}, [element, form]);

	function applyChanges(values: propertiesFormSchemaType) {
		const { height } = values;
		updateElement(element.id, {
			...element,
			extraAttributes: {
				height,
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
					name="height"
					render={({ field }) => (
						<FormItem>
							<FormLabel>
								{t('Balandligi')} (px): {form.watch('height')}
							</FormLabel>
							<FormControl className="pt-2">
								<Slider
									defaultValue={[field.value]}
									min={5}
									max={200}
									step={1}
									onValueChange={(value) => {
										field.onChange(value[0]);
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
