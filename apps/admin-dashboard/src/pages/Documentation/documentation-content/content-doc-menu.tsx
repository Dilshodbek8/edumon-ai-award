import { useTranslationHook } from '@esm-front/shared/hooks';
import { useDocumentationControllerFindAllMenus } from '@esm-front/shared';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { DocsMenu } from '@esm-front/shared/types';
import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { DocsContentSchema } from './schema';

export default function DocumentationContentMenuSection() {
	const { t } = useTranslation();
	const form = useFormContext<DocsContentSchema>();
	const { translate } = useTranslationHook();

	const {
		data: menus,
		isLoading: isMenusLoading,
		refetch: refetchMenus,
	} = useDocumentationControllerFindAllMenus<Array<DocsMenu>>();

	const docsMenuOptions = useMemo(() => {
		if (!menus) return [];
		return menus.map((menu) => ({
			value: menu.id,
			label: `${translate(menu, 'title')} - (${menu.type})`,
		}));
	}, [menus]);

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					{t('Documentation Menu')}
				</CardTitle>
				<CardDescription>
					{t(
						'Select the parent menu where this content will be displayed. This determines the navigation structure.',
					)}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<FormField
					control={form.control}
					name="menu_id"
					render={({ field }) => (
						<FormItem>
							<FormLabel htmlFor="menu_id" isRequired>
								{t('Menu')}
							</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									inputId="menu_id"
									id="menu_id"
									placeholder={t('Select documentation menu')}
									options={docsMenuOptions}
									refetchAfterRedirect={refetchMenus}
									isLoading={isMenusLoading}
									createURL="/documentation?current=docs-menu"
								/>
							</FormControl>
							<p className="text-xs text-muted-foreground">
								{t('Choose the menu category that best fits this documentation page')}
							</p>
							<FormMessage />
						</FormItem>
					)}
				/>
			</CardContent>
		</Card>
	);
}
