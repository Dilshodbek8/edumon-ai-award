import { Button } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TAdministrationSchema } from '../schema';

interface Props {
	setActions: SetPageActions;
	total: number;
}

export const SettingsHeader: FC<Props> = ({ total, setActions }) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<TAdministrationSchema>();

	function handleCreate() {
		setActions({
			isOpen: true,
			type: 'create',
		});
		reset();
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">{t('Tizim Sozlamalari')}</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('tizim boshqaruvi')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<Button onClick={handleCreate} disabled={total === 1}>
				{t('Boshqaruv sozlamalarini qo‘shish')}
			</Button>
		</header>
	);
};
