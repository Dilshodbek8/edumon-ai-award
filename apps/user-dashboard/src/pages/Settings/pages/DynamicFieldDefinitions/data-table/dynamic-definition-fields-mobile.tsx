import type {
	CreateDynamicFieldDefinitionDtoType,
	DynamicFieldDefinitionControllerFindAllTargetEntity,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	EllipsesText,
} from '@esm-front/shared-ui';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import {
	definitionTypeOptions,
	targetEntityOptions,
} from '@user-dashboard/components/dynamic-definition-fields/constants/definition-field-options';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '@user-dashboard/components/dynamic-definition-fields/dynamic-defination-field-form';
import { MinusIcon, MoreVertical, Pen, Trash2 } from 'lucide-react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly onRemove: (id: string) => void;
	readonly onEdit: (id: string) => void;
	readonly dynamicDefinitionFields: DynamicFieldDefinitionControllerFindOneDtoType[];
}

export default function DynamicDefinitionFieldsMobile({
	onRemove,
	onEdit,
	dynamicDefinitionFields,
}: Props) {
	const { t } = useTranslation();
	const { page, take } = usePagination();

	const foundTargetEntity = useCallback(
		(entity: DynamicFieldDefinitionControllerFindAllTargetEntity) => {
			return targetEntityOptions.find((option) => option.value === entity);
		},
		[],
	);

	const foundDefinitionType = useCallback(
		(type: CreateDynamicFieldDefinitionDtoType) => {
			return definitionTypeOptions.find((option) => option.value === type);
		},
		[],
	);

	return (
		<>
			{dynamicDefinitionFields?.map((element, index) => {
				return (
					<Card key={element.id} className="my-2 w-full">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">
									<span className="mr-1">№</span>
									{calculatePaginatedRowIndex({
										page,
										take,
										rowIndex: index,
									})}
								</h2>
								<DropdownMenu>
									<DropdownMenuTrigger onClick={(e) => e.stopPropagation()} asChild>
										<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
											<MoreVertical size={ACTIONS_ICON_SIZE} />
										</div>
									</DropdownMenuTrigger>
									<DropdownMenuContent className="bg-background">
										<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
										<DropdownMenuSeparator />
										<DropdownMenuItem
											className="flex cursor-pointer gap-2"
											onClick={() => onEdit(element?.id)}
										>
											<Pen size={ACTIONS_ICON_SIZE} />
											{t('Tahrirlash')}
										</DropdownMenuItem>
										<DropdownMenuItem
											onClick={() => onRemove(element?.id)}
											className="flex cursor-pointer gap-2 text-red-500 hover:bg-destructive/10 hover:text-destructive"
										>
											<Trash2 size={ACTIONS_ICON_SIZE} />
											{t("O'chirish")}
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										<EllipsesText
											name={element?.label}
											side="bottom"
											align="center"
											className="max-w-xs"
										/>
									}
									label={t('Maydon nomi')}
								/>

								<CardListSection
									content={
										element?.type ? (
											foundDefinitionType(element?.type)?.label
										) : (
											<MinusIcon />
										)
									}
									label={t('Turi')}
								/>
								<CardListSection
									content={element?.required ? t('Ha') : t('Yoq')}
									label={t('Majburiy maydon sifatida belgilanganmi')}
								/>
								<CardListSection
									content={element?.is_active ? t('Ha') : t('Yoq')}
									label={t('Aktiv maydon sifatida belgilanganmi')}
								/>
								<CardListSection
									content={formatDateLocal(element?.created_at)}
									label={t('Yaratilgan sana')}
								/>
								<CardListSection
									content={foundTargetEntity(element?.target_entity)?.label}
									label={t("Biriktirilgan bo'lim")}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
