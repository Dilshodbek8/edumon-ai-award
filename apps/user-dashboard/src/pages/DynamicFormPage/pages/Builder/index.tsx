import { useFormControllerGetOne } from '@esm-front/shared';
import { DynamicBreadcrumbs, FullScreenLoader } from '@esm-front/shared-ui';
import type { FormResponse } from '@esm-front/shared/types';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import FormBuilder from './_components/form-builder';
import DesignerContextProvider from './context/DesignerContext';

export default function BuilderPage() {
	const [defaultLayout, setDefaultLayout] = useState(undefined);
	const [defaultCollapsed, setDefaultCollapsed] = useState(undefined);

	const { t } = useTranslation();

	useEffect(() => {
		localStorage.removeItem('react-resizable-panels:layout');
		localStorage.removeItem('react-resizable-panels:collapsed');
		document.cookie =
			'react-resizable-panels:layout=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';

		const layout = localStorage.getItem('esm:builder-layout-v2');
		const collapsed = localStorage.getItem('esm:builder-collapsed-v2');

		const parseJSON = (value: string) => {
			try {
				return JSON.parse(value);
			} catch (e) {
				console.error('Failed to parse JSON:', e);
				return undefined;
			}
		};

		setDefaultLayout(layout ? parseJSON(layout) : undefined);
		setDefaultCollapsed(collapsed ? parseJSON(collapsed) : undefined);

		document.body.classList.add('no-scroll');

		return () => {
			document.body.classList.remove('no-scroll');
		};
	}, []);

	const params = useParams<{ id: string }>();

	const { data: forms, isLoading } = useFormControllerGetOne<FormResponse>(
		params.id!,
		{
			query: {
				enabled: !!params.id,
				queryKey: ['builder', { id: params.id }],
			},
		},
	);

	if (isLoading) return <FullScreenLoader />;

	return (
		<div className="flex min-h-0 flex-1 flex-col bg-muted/30">
			<div className="shrink-0 border-b border-border/70 bg-background">
				<div className="px-6 py-3">
					<DynamicBreadcrumbs
						items={[
							{
								title: t('Dinamik shakllar'),
								link: '/dynamic-page-form',
							},
							{
								title: t('Shakl maydonlari'),
								link: `/dynamic-page-form/${forms?.id}`,
							},
						]}
					/>
				</div>
			</div>
			<div className="min-h-0 flex-1">
				<DesignerContextProvider>
					<FormBuilder
						defaultLayout={defaultLayout}
						defaultCollapsed={defaultCollapsed}
						navCollapsedSize={4}
						form={forms!}
					/>
				</DesignerContextProvider>
			</div>
		</div>
	);
}
