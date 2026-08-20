import {
	CreateDynamicFieldDefinitionDtoType,
	DynamicFieldDefinitionControllerFindAllTargetEntity,
} from '@esm-front/shared';
import { t } from 'i18next';

export const definitionTypeOptions = [
	{
		value: CreateDynamicFieldDefinitionDtoType.TEXT,
		label: t('Matn maydoni'),
	},
	{
		value: CreateDynamicFieldDefinitionDtoType.NUMBER,
		label: t('Raqam maydoni'),
	},
	{
		value: CreateDynamicFieldDefinitionDtoType.DATE,
		label: t('Sana maydoni'),
	},
	{
		value: CreateDynamicFieldDefinitionDtoType.SELECT,
		label: t('Tanlov maydoni'),
	},
	{
		value: CreateDynamicFieldDefinitionDtoType.MULTI_SELECT,
		label: t("Ko'p tanlov maydoni"),
	},
	{
		value: CreateDynamicFieldDefinitionDtoType.BOOLEAN,
		label: t('Mantiqiy maydon (true/false)'),
	},
];

export const targetEntityOptions = [
	{
		value: DynamicFieldDefinitionControllerFindAllTargetEntity.LEAD,
		label: t('Mijozlar manbasiga'),
	},
	{
		value: DynamicFieldDefinitionControllerFindAllTargetEntity.STUDENT,
		label: t('Talaba manbasiga'),
	},
];
