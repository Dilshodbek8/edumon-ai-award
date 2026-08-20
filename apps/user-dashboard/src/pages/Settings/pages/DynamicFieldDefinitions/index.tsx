import {
	DynamicFieldDefinitionControllerFindAllTargetEntity,
	useDynamicFieldDefinitionControllerFindAll,
} from '@esm-front/shared';
import { ReactSelect, type TSelectEvent } from '@esm-front/shared-ui';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '@user-dashboard/components/dynamic-definition-fields/dynamic-defination-field-form';
import DynamicFieldBuilder from '@user-dashboard/components/dynamic-definition-fields/dynamic-field-builder';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import DynamicDefinitionFieldsDataTable from './data-table/dynamic-definition-fields-table';

export default function DynamicFieldDefinitions() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const [selectedDynamicDefinitionEntity, setSelectedDynamicDefinitionEntity] =
		useState<DynamicFieldDefinitionControllerFindAllTargetEntity | undefined>(
			undefined,
		);

	const { data: dynamicFieldDefinitions, isLoading } =
		useDynamicFieldDefinitionControllerFindAll<
			Array<DynamicFieldDefinitionControllerFindOneDtoType>
		>(
			{
				branch_id: userData?.active_branch_id as string,
				target_entity: selectedDynamicDefinitionEntity,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
					queryKey: [
						'dynamic-field-definition',
						{
							branch_id: userData?.active_branch_id,
							target_entity: selectedDynamicDefinitionEntity,
						},
					],
				},
			},
		);

	const dynamicFieldTargetOptions = useMemo(() => {
		const labels: Record<
			DynamicFieldDefinitionControllerFindAllTargetEntity,
			string
		> = {
			LEAD: t('Lid'),
			STUDENT: t("O'quvchi"),
		};
		return Object.values(DynamicFieldDefinitionControllerFindAllTargetEntity).map(
			(entity) => ({
				label: labels[entity],
				value: entity,
			}),
		);
	}, [t]);

	function onDynamicFieldTargetChange(value: TSelectEvent) {
		setSelectedDynamicDefinitionEntity(
			value as DynamicFieldDefinitionControllerFindAllTargetEntity,
		);
	}

	const total = dynamicFieldDefinitions?.length;

	return (
		<>
			<div className="flex items-start lg:items-center justify-between p-4 border rounded-sm flex-col lg:flex-row gap-4">
				<div className="flex items-start lg:items-center gap-2 flex-col lg:flex-row">
					<h1 className="xl:text-lg md:text-base text-sm font-semibold">
						{t("Dinamik maydon ta'riflari ro'yhati")}
					</h1>

					<span
						className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
						aria-live="polite"
					>
						{total ? `${total} ${t('maydon')}` : `${t('Mavjud emas')}`}
					</span>
				</div>
				<div className="flex items-center gap-2 flex-wrap">
					<ReactSelect
						className="min-w-60"
						options={dynamicFieldTargetOptions}
						value={selectedDynamicDefinitionEntity}
						isClearable
						isSearchable={false}
						onChange={onDynamicFieldTargetChange}
						placeholder={t("Bo'limni tanlang")}
					/>

					<DynamicFieldBuilder targetEntity={null} />
				</div>
			</div>
			<DynamicDefinitionFieldsDataTable
				dynamicFieldDefinitions={dynamicFieldDefinitions || []}
				isLoading={isLoading}
			/>
		</>
	);
}
