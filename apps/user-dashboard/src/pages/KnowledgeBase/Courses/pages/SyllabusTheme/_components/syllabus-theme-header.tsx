import {
	Button,
	EllipsesText,
	SearchInputComponent,
} from '@esm-front/shared-ui';
import type {
	ISyllabusType,
	ResultUseQuerySyllabusThemeType,
} from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { MinusIcon, Plus } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { ChangeOrderSyllabusTheme } from './change-order-syllabus-theme';

interface Props {
	readonly themes: ResultUseQuerySyllabusThemeType | undefined;
	readonly setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
	readonly curriculumData: ISyllabusType | undefined;
}

export const SyllabusThemeHeader: FC<Props> = ({
	themes,
	curriculumData,
	setSearchTerm,
}) => {
	const { t } = useTranslation();
	const { id: syllabusThemeId } = useParams<{ id: string }>();
	const navigate = useNavigate();

	return (
		<header className="mb-2 flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-3 md:flex-nowrap">
			<div className="flex flex-wrap items-center gap-2 text-lg md:text-xl">
				<div className="max-w-96 font-medium">
					<EllipsesText
						side="bottom"
						align="start"
						className="font-medium"
						name={curriculumData?.name!}
					/>
				</div>
				<span>{t("O'quv rejasining")}</span>
				<MinusIcon className="h-4 w-4" />
				<span>{t("Mavzular ro'yxati")}</span>
			</div>
			<div className="w-full gap-2 md:flex md:w-max">
				<div className="my-2">
					<SearchInputComponent
						placeholder={t('Mavzuni izlash')}
						onChange={(event) => setSearchTerm(event.target.value)}
					/>
				</div>
				<div className="my-2 flex gap-2">
					<ChangeOrderSyllabusTheme themes={themes} />
					<Button
						full
						onClick={() => {
							navigate(
								`/learning-hub/courses/syllabus-theme-create?syllabus-theme-id=${syllabusThemeId}&course_id=${curriculumData?.course_id}`,
							);
						}}
						size="md"
						className="w-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
						type="button"
						icon={<Plus size={ACTIONS_ICON_SIZE} />}
					>
						{t("Mavzu qo'shish")}
					</Button>
				</div>
			</div>
		</header>
	);
};
