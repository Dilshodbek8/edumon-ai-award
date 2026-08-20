import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { SalaryCalculationResult } from '@esm-front/shared/types';
import { formatCurrency } from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';

type Props = {
	readonly calculationResult: SalaryCalculationResult[];
	readonly onSelectStaff?: (row: SalaryCalculationResult) => void;
};

export default function SalaryCalculationMobile({
	calculationResult,
	onSelectStaff,
}: Props) {
	const { t } = useTranslation();
	return (
		<>
			{calculationResult?.map((element, index) => {
				return (
					<Card
						key={index}
						className="my-2 w-full cursor-pointer transition-colors hover:bg-muted/40"
						onClick={() => onSelectStaff?.(element)}
					>
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">№ {index + 1}</h2>
							</div>
						</CardHeader>

						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										<EllipsesText
											side="bottom"
											align="center"
											name={element?.staff?.first_name}
										/>
									}
									label={t('Xodim ismi')}
								/>
								<CardListSection
									content={
										<EllipsesText
											side="bottom"
											align="center"
											name={element?.staff?.last_name}
										/>
									}
									label={t('Xodim familyasi')}
								/>

								<CardListSection
									content={formatCurrency(element?.net_amount ?? 0, 'uz-UZ', 'UZS', 0)}
									label={t('Umumiy ish haqi')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
