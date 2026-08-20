import { Button, Separator } from '@esm-front/shared-ui';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';
import { FormElements } from '../FormElements';

function PropertiesFormSidebar() {
	const { selectedElement, setSelectedElement } = useDesigner();
	const { t } = useTranslation();

	if (!selectedElement) return null;
	const PropertiesForm = FormElements[selectedElement?.type].propertiesComponent;

	return (
		<div className="flex flex-col p-2">
			<div className="flex h-full items-center justify-between">
				<p className="font-medium text-sm lg:text-base text-foreground/70">
					{t('Faol shakl xususiyatlari')}
				</p>
				<Button
					size="icon"
					onClick={() => setSelectedElement(null)}
					className="size-8"
					variant="ghost"
				>
					<X className="h-5 w-5" />
				</Button>
			</div>
			<Separator className="mt-1 mb-4" />
			<PropertiesForm elementInstance={selectedElement} />
		</div>
	);
}

export default PropertiesFormSidebar;
