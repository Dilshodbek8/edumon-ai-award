import { useTranslationHook } from '@esm-front/shared/hooks';
import { PermissionAction } from '@esm-front/shared';
import type { PermissionEntity } from '@esm-front/shared';
import {
	Checkbox,
	HintCoverInfo,
	TableCell,
	TableRow,
} from '@esm-front/shared-ui';
import { MinusIcon } from 'lucide-react';
import { memo, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import type { rolesFormSchemaType } from '../schema';
import { permissionChecker } from '../utils/permission-checker';

interface Props {
	item: PermissionEntity;
}

function PermissionCheckboxCell({
	permission,
}: {
	permission: PermissionEntity | undefined;
}) {
	const { translate } = useTranslationHook();
	const { watch, setValue } = useFormContext<rolesFormSchemaType>();

	const permissions = watch('permissions') ?? [];

	if (!permission) return <TableCell className="min-w-20 text-center" />;

	const isChecked = permissions.includes(permission.id);

	// Cascade: when a permission has `related_permissions`, checking/unchecking
	// it propagates to every related permission ID. Backend models this via the
	// self-referential `parent_permission_id` (see Permission Prisma model).
	const cascadeIds = [
		permission.id,
		...(permission.related_permissions ?? []).map((p) => p.id),
	];

	const togglePermission = (val: boolean) => {
		if (val) {
			setValue('permissions', [...new Set([...permissions, ...cascadeIds])], {
				shouldDirty: true,
			});
		} else {
			setValue(
				'permissions',
				permissions.filter((id) => !cascadeIds.includes(id)),
				{ shouldDirty: true },
			);
		}
	};

	return (
		<TableCell className="min-w-20 text-center">
			<div className="flex items-center justify-center w-full gap-3 mb-1">
				<Checkbox checked={isChecked} onCheckedChange={togglePermission} />
				{translate(permission, 'description') ? (
					<HintCoverInfo>
						<div className="flex flex-col gap-2 text-xs">
							<div className="text-sm font-semibold">
								{translate(permission, 'name')}
							</div>
							{translate(permission, 'description') || <MinusIcon />}
						</div>
					</HintCoverInfo>
				) : null}
			</div>
		</TableCell>
	);
}

function PermissionGroupRowImpl({ item }: Props) {
	const { translate } = useTranslationHook();
	const { watch, setValue, getValues, trigger } =
		useFormContext<rolesFormSchemaType>();

	const permissions = watch('permissions') ?? [];

	const isAllChecked = (rowPermissions: PermissionEntity[]) => {
		if (rowPermissions.length === 0) return false;
		return rowPermissions.every((perm) => permissions.includes(perm.id));
	};

	// "Hammasi" (select-all) toggles every CRUD permission in the row plus any
	// `related_permissions` declared on each of them. So checking "Hammasi" on
	// `LEAD_BOARD` also pulls in LEAD_BOARD_LIST/CREATE etc., matching the
	// single-checkbox cascade behavior.
	const checkAllRows = (
		rowPermissions: PermissionEntity[],
		isChecked: boolean,
	) => {
		const currentPermissions = getValues('permissions') || [];
		const cascadeIds = rowPermissions.flatMap((perm) => [
			perm.id,
			...(perm.related_permissions ?? []).map((p) => p.id),
		]);

		if (isChecked) {
			const updatedPermissions = [
				...new Set([...currentPermissions, ...cascadeIds]),
			];
			setValue('permissions', updatedPermissions, { shouldDirty: true });
		} else {
			const updatedPermissions = currentPermissions.filter(
				(id) => !cascadeIds.includes(id),
			);
			setValue('permissions', updatedPermissions, { shouldDirty: true });
		}
		trigger('permissions');
	};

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
			<TableCell className="min-w-48 pl-8 md:w-1/2">
				<p className="truncate py-3 text-sm">{translate(item, 'name')}</p>
			</TableCell>

			{/* Check for the all permissions on each row */}
			<TableCell className="min-w-20 text-center">
				<div className="flex items-center justify-center py-3">
					<Checkbox
						checked={isAllChecked(item.children ?? [])}
						onCheckedChange={(val) =>
							checkAllRows(item.children ?? [], val as boolean)
						}
					/>
				</div>
			</TableCell>

			<PermissionCheckboxCell permission={CREATE} />
			<PermissionCheckboxCell permission={READ} />
			<PermissionCheckboxCell permission={UPDATE} />
			<PermissionCheckboxCell permission={DELETE} />
			<PermissionCheckboxCell permission={DO} />
		</TableRow>
	);
}

// `item` is a stable PermissionEntity from the parent's `permissions` query —
// memoising prevents the row from re-rendering when the parent re-renders for
// unrelated reasons (e.g. typing in the role-name input). The form state still
// drives checkbox updates via the cell's own `watch('permissions')`.
const PermissionGroupRow = memo(PermissionGroupRowImpl);

export default PermissionGroupRow;
