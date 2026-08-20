import { SearchInputComponent } from '@esm-front/shared-ui';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import type { FormResponse } from '@esm-front/shared/types';
import { type ChangeEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../_hooks/useDesigner';
import PropertiesFormSidebar from './PropertiesElementSidebar';
import { FormElementsSidebar } from './SidebarElements';

interface DesignerSidebarProps {
	form: FormResponse;
	isCollapsed: boolean;
}

function DesignerSidebar({ isCollapsed, form }: DesignerSidebarProps) {
	const { selectedElement } = useDesigner();
	const [searchQuery, setSearchQuery] = useState('');
	const inputRef = useRef<HTMLInputElement>(null);
	const { t } = useTranslation();

	const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
		setSearchQuery(e.target.value);
	};

	return (
		<aside className="flex h-full flex-col overflow-y-auto">
			{!selectedElement && (
				<>
					<div className="sticky top-0 z-10 border-b border-border/60 bg-background/95 px-2 pt-2 pb-2 backdrop-blur-sm">
						<SearchInputComponent
							ref={inputRef}
							placeholder={t('Dinamik shakllarni qidirish...')}
							value={searchQuery}
							disabled={form.type === DynamicFormTypeEnum.LEAD_STANDART}
							onChange={handleSearch}
						/>
					</div>
					<div className="px-2 pb-2">
						<FormElementsSidebar
							form={form}
							isCollapsed={isCollapsed}
							searchQuery={searchQuery}
							setSearchQuery={setSearchQuery}
						/>
					</div>
				</>
			)}
			{selectedElement && (
				<div className="p-2">
					<PropertiesFormSidebar />
				</div>
			)}
		</aside>
	);
}

export default DesignerSidebar;
