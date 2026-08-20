import { Label, Separator } from '@esm-front/shared-ui';
import type { ElementsType, FormElement } from '../FormElements';

import { t } from 'i18next';
import { MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const type: ElementsType = 'SeparatorField';

export const SeparatorFieldFormElement: FormElement = {
	type,
	construct: (id: string) => ({
		id,
		type,
	}),
	designerBtnElement: {
		icon: MinusIcon,
		label: t('Ajratuvchi chiziq'),
	},
	designerComponent: DesignerComponent,
	formComponent: FormComponent,
	propertiesComponent: PropertiesComponent,

	validate: () => true,
};

function DesignerComponent() {
	return (
		<div className="flex w-full flex-col gap-2">
			<Label className="text-muted-foreground">{t('Ajratuvchi chiziq')}</Label>
			<Separator />
		</div>
	);
}

function FormComponent() {
	return <Separator />;
}

function PropertiesComponent() {
	const { t } = useTranslation();
	return (
		<p className="font-light text-muted-foreground text-sm">
			{t('Ushbu maydon uchun hech qanday xususiyatlar mavjud emas')}
		</p>
	);
}
