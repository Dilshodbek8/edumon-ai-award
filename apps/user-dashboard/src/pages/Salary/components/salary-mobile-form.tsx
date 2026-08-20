import {
	Button,
	Card,
	CardContent,
	CardHeader,
	CardListSection,
} from '@esm-front/shared-ui';
import type { SalaryType } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { EyeIcon, MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

type Props = {
	readonly salaryResult: Array<SalaryType>;
};

export default function SalaryMobileForm({ salaryResult }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();

	return (
		<>
			{salaryResult?.map((element, index) => {
				return (
					<Card key={index} className="my-2 w-full">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">№ {index + 1}</h2>
								<div className="flex gap-2">
									<Button
										onClick={() => navigate(`/salary/${element?.id}`)}
										variant="outline"
										type="button"
										size="icon"
									>
										<EyeIcon />
									</Button>
								</div>
							</div>
						</CardHeader>

						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										<div className="flex gap-2">
											<span>{formatDateLocal(element?.from_date as string)}</span>
											<span>{formatDateLocal(element?.to_date as string)}</span>
										</div>
									}
									label={t('Dan - Gacha')}
								/>
								<CardListSection
									content={formatDateLocal(element?.created_at as string)}
									label={t('Yaratilgan sana')}
								/>

								<CardListSection
									content={
										element?.createdBy ? (
											<span>
												{element?.createdBy?.first_name} {element?.createdBy?.last_name}
											</span>
										) : (
											<MinusIcon />
										)
									}
									label={t('Tomonidan tasdiqlangan')}
								/>

								<CardListSection
									content={
										element?.approved_at ? (
											<span>{formatDateLocal(element?.approved_at as string)}</span>
										) : (
											<MinusIcon />
										)
									}
									label={t('Tasdiqlangan sana')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
}
