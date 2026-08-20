import { Button } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import { PlusIcon } from 'lucide-react';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import type { LeadCommentsFormSchemaType } from '../schema';

interface Props {
	readonly total: number;
	readonly setActions: SetPageActions;
}

const LeadCommentHeader: FC<Props> = ({ total, setActions }) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<LeadCommentsFormSchemaType>();
	const location = useLocation();
	const fullLocationPathNameWithQueryParams = `${location.pathname}${location.search}`;

	function handleAddComment() {
		reset({
			text: undefined,
			board_id: undefined,
			list_id: undefined,
			task_members: undefined,
			deadline: undefined,
			redirect_to: fullLocationPathNameWithQueryParams,
			with_task: undefined,
		});

		setActions({
			isOpen: true,
			type: 'create',
		});
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-2 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium lg:text-lg text-base">
					{t("Mijoz eslatmalar ro'yhati")}
				</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('eslatmalar')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<Button
				aria-label="Add lead comment"
				onClick={handleAddComment}
				className="mt-2 w-full md:mt-0 md:w-auto"
			>
				<PlusIcon className="h-5 w-5" />
				<span className="ml-1">{t("Yangi eslatma qo'shish")}</span>
			</Button>
		</header>
	);
};

export default LeadCommentHeader;
