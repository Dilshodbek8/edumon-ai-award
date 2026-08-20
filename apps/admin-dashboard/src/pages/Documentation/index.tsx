import {
	DynamicBreadcrumbs,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import DocumentationContent from './documentation-content';
import DocumentationMenu from './documentation-menu';

export default function Documentation() {
	const { t } = useTranslation();
	const [current, setCurrent] = useQueryState('current', parseAsString);

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Dokumentatsiya'),
							link: '/documentation',
						},
					]}
				/>
			</div>

			<Wrapper>
				<Tabs
					onValueChange={(value) => setCurrent(value)}
					defaultValue={current || 'docs-menu'}
				>
					<TabsList className="bg-secondary w-max">
						<TabsTrigger value="docs-menu">{t('Menu')}</TabsTrigger>
						<TabsTrigger value="docs-content">{t('Content')}</TabsTrigger>
					</TabsList>
					<TabsContent value="docs-menu">
						<DocumentationMenu />
					</TabsContent>
					<TabsContent value="docs-content">
						<DocumentationContent />
					</TabsContent>
				</Tabs>
			</Wrapper>
		</>
	);
}
