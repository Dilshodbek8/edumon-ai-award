import {
	handleApiError,
	useDynamicFieldDefinitionControllerRemove,
} from '@esm-front/shared';
import { Button, DataTable, useConfirm } from '@esm-front/shared-ui';
import { useQueryClient } from '@tanstack/react-query';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '@user-dashboard/components/dynamic-definition-fields/dynamic-defination-field-form';
import { TextSelectIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { parseAsString, useQueryState } from 'nuqs';
import dynamicDefinitionFieldsColumns from './dynamic-definition-fields-columns';
import DynamicDefinitionFieldsMobile from './dynamic-definition-fields-mobile';

interface Props {
	dynamicFieldDefinitions: Array<DynamicFieldDefinitionControllerFindOneDtoType>;
	isLoading: boolean;
}

export default function DynamicDefinitionFieldsDataTable({
	dynamicFieldDefinitions,
	isLoading,
}: Props) {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const [, setDynamicDefinitionFieldId] = useQueryState(
		'dynamicDefinitionFieldId',
		parseAsString,
	);

	const {
		mutateAsync: removeDynamicFieldDefinition,
		isPending: isRemovingDynamicFieldDefinition,
	} = useDynamicFieldDefinitionControllerRemove({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['dynamic-field-definition'],
				});
				toast.success(
					t("Dinamik maydon ta'rifini o'chirish muvaffaqiyatli amalga oshirildi"),
				);
			},
			onError: (err) => handleApiError(err),
		},
	});

	const confirm = useConfirm();

	function onEdit(id: string) {
		setDynamicDefinitionFieldId(id);
	}

	function onDelete(id: string) {
		confirm({
			title: t("Dinamik maydon ta'rifini o'chirish"),
			body: t("Shu maydonni o'chirishni xoxlaysizmi?"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: isRemovingDynamicFieldDefinition,
		}).then(() => {
			removeDynamicFieldDefinition({ id });
		});
	}

	const columns = dynamicDefinitionFieldsColumns({
		onEdit,
		onDelete,
	});

	return (
		<DataTable
			columns={columns}
			isLoading={isLoading}
			data={dynamicFieldDefinitions || []}
			empty={{
				title: t("Dinamik maydon ta'riflari ro'yhati mavjud emas"),
				icon: (
					<Button
						type="button"
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<TextSelectIcon className="h-6 w-6" />
					</Button>
				),
				subtitle: t("Siz hali hech qanday dinamik maydon ta'rif qo'shmagansiz"),
			}}
			responsiveComponent={
				<DynamicDefinitionFieldsMobile
					dynamicDefinitionFields={dynamicFieldDefinitions}
					onRemove={onDelete}
					onEdit={onEdit}
				/>
			}
		/>
	);
}
