import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	DynamicTooltip,
	Form,
	Separator,
	cn,
} from '@esm-front/shared-ui';
import type { FormResponse } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { EyeIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';
import { formSchema } from '../../schema';
import { DefaultFields } from '../Designer/default-fields';
import { type FormElementInstance, FormElements } from '../FormElements';

interface Props {
	form: FormResponse;
}

export default function PreviewDynamicElements({ form }: Props) {
	const { elements } = useDesigner();
	const methods = useForm({
		resolver: zodResolver(formSchema),
	});
	const [open, setOpen] = useState(false);

	const { t } = useTranslation();

	const handleActionOpen = () => {
		setOpen(true);
	};

	const renderElement = (element: FormElementInstance) => {
		const FormComponent = FormElements[element.type]?.formComponent;

		if (element.type === 'SpacerField') {
			return (
				<div
					key={element.id}
					className={cn(`h-[${element?.extraAttributes?.height}] my-2`)}
				/>
			);
		}

		if (element.type === 'SeparatorField') {
			return <Separator key={element.id} className="my-2" />;
		}
		if (element.type === 'ParagraphField' || element.type === 'SubTitleField') {
			return (
				<div key={element.id} className="my-2">
					<FormComponent elementInstance={element} />
				</div>
			);
		}

		return (
			<div key={element.id} className="rounded-lg border p-4 shadow-sm">
				<FormComponent elementInstance={element} />
			</div>
		);
	};

	return (
		<div className="relative">
			<DynamicTooltip withArrow content={t("Barcha shakllarni oldindan ko'rish")}>
				<Button
					variant="outline"
					type="button"
					onClick={handleActionOpen}
					icon={<EyeIcon className="h-4 w-4" />}
					size="md"
				>
					{t("Oldindan ko'rish")}
				</Button>
			</DynamicTooltip>

			<Form {...methods}>
				<Credenza open={open} onOpenChange={setOpen}>
					<CredenzaContent className="px-0 pb-0 md:max-w-xl max-w-full w-full">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<EyeIcon className="h-5 w-5" />
							</Button>
							<CredenzaTitle className="my-2 font-medium">
								{t("Elementlarni oldindan ko'rish")}
							</CredenzaTitle>
							<CredenzaDescription className="xl:text-base text-sm text-gray-500 dark:text-foreground">
								{t("Bu yerda barcha forma elementlari ko'rsatiladi")}
							</CredenzaDescription>
						</CredenzaHeader>
						<div className="overflow-y-auto px-4">
							<DefaultFields allowToDelete={false} className="p-0" form={form} />
							<div className="mt-2 flex w-full flex-col gap-4 py-2">
								{elements?.map(renderElement)}
							</div>
						</div>
					</CredenzaContent>
				</Credenza>
			</Form>
		</div>
	);
}
