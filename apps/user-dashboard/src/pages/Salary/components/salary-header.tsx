import { PermissionAction, PermissionType } from '@esm-front/shared';
import { Button } from '@esm-front/shared-ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import SalaryFilter from './salary-filter';
import { parseAsString, useQueryState } from 'nuqs';
import PermissionWrapper from '../../../components/permission-handler/permissionWrapper';
import { SalaryLogsForm } from './salary-logs-form';

interface Props {
	readonly total: number;
}

export function SalaryHeader({ total }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [salaryLogsOpen, setSalaryLogsOpen] = useState(false);
	const [from_date] = useQueryState('from_date', parseAsString);
	const [to_date] = useQueryState('to_date', parseAsString);

	function handleSetupSalary() {
		if (!from_date || !to_date) {
			navigate('/salary/create?action=create');
		} else {
			navigate(
				`/salary/create?from_date=${from_date}&to_date=${to_date}&action=create`,
			);
		}
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-gradient-to-r from-background to-amber-50/30 px-5 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:to-amber-950/10">
			<div className="flex flex-col gap-1">
				<span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
					{t('Moliyaviy hisobot')}
				</span>
				<div className="flex items-center gap-3">
					<h1 className="font-medium md:text-2xl text-xl text-foreground">
						{t("Maoshlar ro'yhati")}
					</h1>
					<span
						className="inline-flex items-center gap-1.5 rounded-full border border-amber-700/15 bg-amber-100/60 px-2.5 py-0.5 text-amber-900 text-xs dark:border-amber-200/20 dark:bg-amber-900/20 dark:text-amber-100"
						aria-live="polite"
					>
						{total ? (
							<>
								<span className="font-mono tabular-nums font-medium">{total}</span>
								<span className="text-amber-900/70 dark:text-amber-100/70">
									{t('moash')}
								</span>
							</>
						) : (
							<span className="text-amber-900/70 dark:text-amber-100/70">
								{t('Mavjud emas')}
							</span>
						)}
					</span>
				</div>
			</div>

			<div className="flex w-full flex-wrap items-center gap-2 md:w-max md:flex-nowrap md:gap-3">
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.SALARY}
				>
					<Button
						variant="outline"
						type="button"
						onClick={() => setSalaryLogsOpen(true)}
					>
						{t('Avans berish')}
					</Button>
					<SalaryLogsForm open={salaryLogsOpen} setOpen={setSalaryLogsOpen} />
				</PermissionWrapper>
				<SalaryFilter />
				<PermissionWrapper
					action={PermissionAction.CREATE}
					type={PermissionType.SALARY}
				>
					<Button type="button" onClick={handleSetupSalary}>
						{t('Hisoblash')}
					</Button>
				</PermissionWrapper>
			</div>
		</header>
	);
}
