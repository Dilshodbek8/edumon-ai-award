import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { Pencil } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { BranchStatus } from '../branch-status';

interface Props {
	readonly data: TBranch[];
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export function MobileBranches({ data, setOpen }: Props) {
	const [, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();
	return (
		<>
			{data?.map((element, index) => {
				return (
					<Card key={element.id} className="my-2 w-full shadow-sm">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">№ {index + 1}</h2>

								<Pencil
									onClick={() => {
										setId(element?.id);
										setOpen(true);
									}}
									className="size-4 cursor-pointer"
								/>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										<EllipsesText name={element?.name} side="bottom" align="start" />
									}
									label={t('Filial nomi')}
								/>

								<CardListSection
									content={<p>{formatDateLocal(element?.created_at)}</p>}
									label={t('Filial yaratilgan sana')}
								/>
								<CardListSection
									content={<BranchStatus is_active={element?.is_active} />}
									label={t('Holati')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
