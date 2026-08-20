import type { LanguageResponseDto } from '@esm-front/shared';
import { DataTable } from '@esm-front/shared-ui';
import { parseAsString, useQueryState } from 'nuqs';
import { Languages } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageDelete } from '../hooks/useLanguageDelete';
import languageColumns from './language-columns';

interface ILanguageTableProps {
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
	readonly data: LanguageResponseDto[];
	readonly isLoading: boolean;
}

export default function LanguageDataTable({
	data,
	setIsOpen,
	isLoading,
}: ILanguageTableProps) {
	const { t } = useTranslation();
	const [, setCode] = useQueryState('code', parseAsString);
	const { handleDeleteLanguage } = useLanguageDelete();

	const handleEdit = (model: LanguageResponseDto) => {
		setIsOpen(true);
		setCode(model.code);
	};

	const handleDelete = (model: LanguageResponseDto) => {
		handleDeleteLanguage(model.code);
	};

	const cols = languageColumns({
		handleEdit,
		handleDelete,
	});

	return (
		<DataTable
			columns={cols}
			data={data}
			isLoading={isLoading}
			empty={{
				title: t("Tillar ro'yxati topilmadi"),
				subtitle: t('Tillar mavjud emas'),
				icon: <Languages />,
			}}
		/>
	);
}
