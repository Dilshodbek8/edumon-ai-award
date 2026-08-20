import { Button } from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { PlusIcon } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StudentTabHeader } from '../../_components/student-tab-header';
import type { StudentNotesFormSchemaType } from '../_schema';

interface Props {
	total: number;
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
}

export const StudentNotesHeader: FC<Props> = ({ total, setActions }) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<StudentNotesFormSchemaType>();

	return (
		<StudentTabHeader
			title={t("Izohlar ro'yhati")}
			count={total}
			countLabel={t('izoh')}
			actions={
				<Button
					icon={<PlusIcon size={ACTIONS_ICON_SIZE} />}
					onClick={() => {
						setActions({
							isOpen: true,
							type: 'create',
						});
						reset({
							description: undefined,
						});
					}}
					size="md"
					className="w-max focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
					aria-label={t("Yangi izoh qo'shish")}
				>
					{t("Yangi izoh qo'shish")}
				</Button>
			}
		/>
	);
};
