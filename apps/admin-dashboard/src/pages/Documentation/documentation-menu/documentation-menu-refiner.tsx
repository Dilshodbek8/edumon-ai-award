import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	Button,
	FormControl,
	FormField,
	FormItem,
	Label,
	ReactSelect,
	Switch,
} from '@esm-front/shared-ui';
import type { DocsMenu } from '@esm-front/shared/types';
import { ActivitySquareIcon } from 'lucide-react';
import { useId, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import type { DocsMenuRefinerSchema } from './schema/menu';

interface Props {
	readonly menus: DocsMenu[];
	readonly resetRefiner: () => void;
}

export default function DocumentationMenuRefiner({
	menus,
	resetRefiner,
}: Props) {
	const { t } = useTranslation();
	const id = useId();

	const { control } = useFormContext<DocsMenuRefinerSchema>();

	const [, setParentId] = useQueryState('parent_id', parseAsString);

	const { translate } = useTranslationHook();

	const menuOptions = useMemo(() => {
		if (!menus || menus.length === 0) return [];

		return menus
			.filter((menu) => menu.parent_id === null)
			.map((menu) => ({
				value: menu.id,
				label: `${translate(menu, 'title')} (${menu.type})`,
			}));
	}, [menus, translate]);

	return (
		<div className="flex md:items-center items-start gap-2 md:flex-row flex-col">
			<FormField
				control={control}
				name="is_active"
				render={({ field }) => {
					return (
						<div className="border-input has-data-[state=checked]:border-primary/50 relative flex w-full items-start gap-2 rounded-md border p-4 shadow-xs outline-none">
							<Switch
								id={id}
								className="h-6 w-10 [&_span]:size-5 data-[state=checked]:[&_span]:translate-x-4.5 data-[state=checked]:[&_span]:rtl:-translate-x-4.5 after:absolute after:inset-0 order-1"
								aria-describedby={`${id}-description`}
								checked={field.value}
								onCheckedChange={(value) => {
									field.onChange(value);
								}}
							/>
							<div className="flex grow items-center gap-3">
								<ActivitySquareIcon />
								<div className="grid grow gap-2">
									<Label htmlFor={id}>{t('Faol menyu')}</Label>
									<p id={`${id}-description`} className="text-muted-foreground text-xs">
										{t('Faqat faol menyu ko`rishni taqdim qiladi')}
									</p>
								</div>
							</div>
						</div>
					);
				}}
			/>

			<FormField
				control={control}
				name="parent_id"
				render={({ field }) => {
					return (
						<FormItem className="w-full">
							<FormControl>
								<ReactSelect
									value={field.value}
									onChange={(value) => {
										field.onChange(value);
										setParentId(value as string || null);
									}}
									isDisabled
									placeholder={t("Ota element bo'yicha")}
									options={menuOptions}
									isMulti={false}
									isClearable={false}
									isSearchable={true}
								/>
							</FormControl>
						</FormItem>
					);
				}}
			/>

			<Button onClick={resetRefiner} variant="secondary">
				{t('Tozalash')}
			</Button>
		</div>
	);
}
