import { useTranslationHook } from '@esm-front/shared/hooks';
import { PermissionAction, type PermissionEntity } from '@esm-front/shared';
import {
	Checkbox,
	FormField,
	HintCoverInfo,
	TableCell,
	TableRow,
} from '@esm-front/shared-ui';
import { MinusIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type Control, useFormContext } from 'react-hook-form';
import type { rolesFormSchemaType } from '../schema';
import { permissionChecker } from '../utils/permission-checker';

interface Props {
	readonly item: PermissionEntity;
	readonly isAllChecked: (relatedPermissions: Array<{ id: string }>) => boolean;
	readonly handleCheckboxChange: (
		permission: PermissionEntity | undefined,
		isChecked: boolean,
	) => void;
	readonly checkAllRows: (
		relatedPermissions: Array<{ id: string }>,
		isChecked: boolean,
	) => void;
}

function PermissionCheckboxCell({
	permission,
	control,
	checked,
	onChange,
}: {
	permission: PermissionEntity | undefined;
	control: Control<rolesFormSchemaType>;
	checked: boolean;
	onChange: (checked: boolean) => void;
}) {
	const { translate } = useTranslationHook();
	if (!permission) return <TableCell className="min-w-20 text-center" />;

	return (
		<TableCell className="min-w-20 text-center">
			<div className="flex items-start justify-center w-full gap-3 mb-1">
				<FormField
					control={control}
					name="permissions"
					render={({ field }) => (
						<Checkbox
							{...field}
							onCheckedChange={(e) => onChange(e as boolean)}
							checked={checked}
						/>
					)}
				/>
				{translate(permission, 'description') ? (
					<HintCoverInfo>
						<div className="flex flex-col gap-2 text-xs">
							<div className="text-sm font-semibold">
								{translate(permission, 'name')}
							</div>
							{translate(permission, 'description') ? (
								translate(permission, 'description')
							) : (
								<MinusIcon />
							)}
						</div>
					</HintCoverInfo>
				) : null}
			</div>
		</TableCell>
	);
}

export function PermissionGroupRow({
	item,
	isAllChecked,
	checkAllRows,
	handleCheckboxChange,
}: Props) {
	const { translate } = useTranslationHook();
	const { watch, control } = useFormContext<rolesFormSchemaType>();
	const permissions = watch('permissions') ?? [];

	const { DO, READ, UPDATE, DELETE, CREATE } = useMemo(
		() => ({
			DO: permissionChecker(item, PermissionAction.DO),
			READ: permissionChecker(item, PermissionAction.READ),
			UPDATE: permissionChecker(item, PermissionAction.UPDATE),
			DELETE: permissionChecker(item, PermissionAction.DELETE),
			CREATE: permissionChecker(item, PermissionAction.CREATE),
		}),
		[item],
	);

	return (
		<TableRow className="border">
			<TableCell className="min-w-48 pl-4 md:w-1/2">
				<div className="flex items-center gap-1.5">
					<div className="w-full truncate py-4 text-base font-normal">
						{translate(item, 'name')}
					</div>
				</div>
			</TableCell>

			{/* Check all row permission handler */}
			<TableCell className="min-w-20 text-center flex items-center justify-center py-4">
				<FormField
					control={control}
					name="permissions"
					render={({ field }) => (
						<Checkbox
							{...field}
							onCheckedChange={(e) => checkAllRows(item.children ?? [], e as boolean)}
							checked={isAllChecked(item.children ?? [])}
						/>
					)}
				/>
			</TableCell>

			<PermissionCheckboxCell
				permission={DO}
				control={control}
				checked={DO ? permissions.includes(DO.id) : false}
				onChange={(checked) => handleCheckboxChange(DO, checked)}
			/>

			<PermissionCheckboxCell
				permission={READ}
				control={control}
				checked={READ ? permissions.includes(READ.id) : false}
				onChange={(checked) => handleCheckboxChange(READ, checked)}
			/>

			<PermissionCheckboxCell
				permission={UPDATE}
				control={control}
				checked={UPDATE ? permissions.includes(UPDATE.id) : false}
				onChange={(checked) => handleCheckboxChange(UPDATE, checked)}
			/>

			<PermissionCheckboxCell
				permission={DELETE}
				control={control}
				checked={DELETE ? permissions.includes(DELETE.id) : false}
				onChange={(checked) => handleCheckboxChange(DELETE, checked)}
			/>

			<PermissionCheckboxCell
				permission={CREATE}
				control={control}
				checked={CREATE ? permissions.includes(CREATE.id) : false}
				onChange={(checked) => handleCheckboxChange(CREATE, checked)}
			/>
		</TableRow>
	);
}
