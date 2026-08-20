import {
	usePermissionControllerGetResource,
	PermissionStructure,
	Scope,
	type PermissionEntity,
} from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { useEffect, useMemo, useRef } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

export default function PermissionGroupOptionsField() {
	const { t } = useTranslation();
	const { control, watch, setValue } = useFormContext();

	const selectedScope = watch('scope');

	const { data, isLoading } = usePermissionControllerGetResource<
		APIResponse<PermissionEntity>
	>(
		{
			scope: selectedScope || Scope.OUTER,
			structure: PermissionStructure.SECTION,
			pageable: false,
		},
		{
			query: {
				queryKey: ['permission-group-options', { scope: selectedScope || Scope.OUTER, structure: PermissionStructure.SECTION }],
				enabled: !!selectedScope,
			},
		},
	);

	const prevScopeRef = useRef(selectedScope);

	useEffect(() => {
		if (prevScopeRef.current && prevScopeRef.current !== selectedScope) {
			setValue('parent_id', '', { shouldValidate: true });
		}
		prevScopeRef.current = selectedScope;
	}, [selectedScope, setValue]);

	const sectionOptions = useMemo(() => {
		if (!data?.data) return [];
		return data.data.map((section) => ({
			label: section.name_uz ?? section.name_en ?? '',
			value: section.id,
		}));
	}, [data]);

	return (
		<FormField
			control={control}
			name="parent_id"
			render={({ field }) => {
				return (
					<FormItem>
						<FormLabel>{t('Ruxsatlar guruhi')}</FormLabel>
						<FormControl>
							<ReactSelect
								{...field}
								isLoading={isLoading}
								placeholder={t('Ruxsatlar guruhini tanlash')}
								isSearchable={false}
								options={sectionOptions}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				);
			}}
		/>
	);
}
