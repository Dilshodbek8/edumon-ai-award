import { Button, SearchInputComponent } from '@esm-front/shared-ui';
import { FilterIcon } from 'lucide-react';
import { type Dispatch, type SetStateAction, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { GroupFilter } from './groups-refiner';

interface Props {
	total: number;
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
}

export function GroupHeader({ total, setSearchTerm }: Props) {
	const { t } = useTranslation();
	const [teacherId] = useQueryState('teacher_id', parseAsString);
	const [groupStatusArr] = useQueryState('group_status_arr', parseAsString);
	const hasGroupFilterParams = [
		teacherId,
		groupStatusArr,
	];
	const [filterOpen, setFilterOpen] = useState(
		hasGroupFilterParams?.some(Boolean),
	);

	return (
		<>
			<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
				<div className="flex items-center gap-2 flex-wrap">
					<h1 className="font-medium md:text-xl text-lg">
						{t("Guruhlar ro'yhati")}
					</h1>
					<span
						className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
						aria-live="polite"
					>
						{total ? `${total} ${t('guruhlar')}` : `${t('Mavjud emas')}`}
					</span>
				</div>

				<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
					<SearchInputComponent
						onChange={(event) => setSearchTerm(event.target.value)}
						placeholder={t('Guruhni izlash')}
					/>
					<Button
						onClick={() => setFilterOpen((prev) => !prev)}
						icon={<FilterIcon className="h-4 w-4" />}
						variant="outline"
					>
						{t('Filtr')}
					</Button>
				</div>
			</header>

			{filterOpen ? <GroupFilter filterOpen={filterOpen} /> : null}
		</>
	);
}
