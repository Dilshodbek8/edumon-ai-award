import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	usePermissionControllerFindAll,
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
import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';

export default function RelatedPermissionFields() {
	const { control } = useFormContext();
	const { data: permissions, isLoading } =
		usePermissionControllerFindAll<Array<PermissionEntity>>();
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const [id] = useQueryState('id', parseAsString);

	// Suffix the action in parentheses so duplicate-named rows (e.g. four "Lid"
	// rows for CRUD) are distinguishable in the search picker.
	const permissionOptions = useMemo(
		() =>
			(permissions ?? []).map((permission) => {
				const name = translate(permission, 'name') || permission.name_uz || '';
				const action = permission.permission_action;
				return {
					label: action ? `${name} (${action})` : name,
					value: permission.id,
				};
			}),
		[permissions, translate],
	);

	return (
		<FormField
			control={control}
			name="related_permissions"
			render={({ field }) => {
				return (
					<FormItem>
						<FormLabel>{t("Bog'liq ruxsatlar")}</FormLabel>
						<FormControl>
							{/*
							 * Radix Credenza/Dialog uses react-remove-scroll which captures
							 * wheel/touch events globally. Stopping propagation at this
							 * boundary lets the React Select MenuList receive its native
							 * wheel scroll instead of having it consumed by the modal lock.
							 */}
							<div
								onWheelCapture={(e) => e.stopPropagation()}
								onTouchMoveCapture={(e) => e.stopPropagation()}
							>
								<ReactSelect
									{...field}
									isLoading={isLoading}
									isMulti={true}
									placeholder={t("Bog'liq ruxsatlarni tanlash")}
									isSearchable={true}
									isOptionDisabled={(option) => id === option.value}
									options={permissionOptions}
									menuPortalTarget={null}
								/>
							</div>
						</FormControl>
						<FormMessage />
					</FormItem>
				);
			}}
		/>
	);
}
