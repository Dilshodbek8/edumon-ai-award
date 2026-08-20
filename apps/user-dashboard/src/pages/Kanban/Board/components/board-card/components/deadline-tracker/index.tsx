import { useDeviceWidth, useLocale } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useKanbanControllerUpdateBoardListCard,
} from '@esm-front/shared';
import {
	Button,
	cn,
	DateTimePicker24Calendar,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuPortal,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import { cannotSetBeforeToday } from '@esm-front/shared/utils';
import { format } from 'date-fns';
import { CalendarIcon, ChevronDown, Clock, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../../main';
import { type PresetOption, presetOptions } from './deadline-presets';

type Props = {
	readonly task: BoardCardModel;
	readonly variantTrigger: 'quadrangle' | 'description';
};

export default function TaskDeadline({ task, variantTrigger }: Props) {
	const { t } = useTranslation();
	const { currentLocale } = useLocale();
	const [isOpen, setIsOpen] = useState(false);
	const [deadlineDate, setDeadlineDate] = useState<string | undefined>(
		task.deadline,
	);
	const { isMobile } = useDeviceWidth();
	const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

	useEffect(() => {
		setDeadlineDate(task.deadline);
	}, [task.deadline]);

	const updateCardDeadline = useKanbanControllerUpdateBoardListCard();

	const handleSuccess = () => {
		queryClient.invalidateQueries({ queryKey: ['kanban/board'] });
		setIsOpen(false);
	};

	const handleDeadlineUpdate = (deadline: string | null) => {
		if (!task.deadline && !deadline) {
			cancelUnConfirmedDeadline();
			return;
		}

		updateCardDeadline.mutate(
			{
				id: task.id,
				data: {
					deadline: deadline as string,
					status: task.status,
					task_status: task.task_status,
				},
			},
			{
				onSuccess: () => {
					if (!deadline) {
						setDeadlineDate(undefined);
					}
					handleSuccess();
					toast.success(
						deadline
							? t("Muddat muvaffaqiyatli o'rnatildi")
							: t("Muddat muvaffaqiyatli o'chirildi"),
					);
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const setDeadline = (date: Date) => {
		const now = new Date();
		now.setHours(0, 0, 0, 0);
		if (date >= now) {
			setDeadlineDate(date.toISOString());
		}
	};

	const handlePresetSelect = (preset: PresetOption) => {
		setDeadlineDate(preset.value.toISOString());
		setSelectedPreset(preset.label);
	};

	const isDeadlineOverdue = () => {
		if (!task.deadline) return false;
		const deadline = new Date(task.deadline);
		const now = new Date();
		now.setHours(0, 0, 0, 0);
		deadline.setHours(0, 0, 0, 0);
		return deadline < now;
	};

	const getDeadlineStatus = () => {
		if (!task.deadline) return null;

		const deadline = new Date(task.deadline);
		const now = new Date();
		const diffTime = deadline.getTime() - now.getTime();
		const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

		if (diffDays < 0) return { text: t("Muddati o'tgan"), color: 'text-red-600' };
		if (diffDays === 0) return { text: t('Bugun'), color: 'text-orange-600' };
		if (diffDays === 1) return { text: t('Ertaga'), color: 'text-yellow-600' };

		return {
			text: t('Yana {{count}} kun ichida', { count: diffDays }),
			color: diffDays <= 7 ? 'text-blue-600' : 'text-gray-600',
		};
	};

	function cancelUnConfirmedDeadline() {
		setDeadlineDate(undefined);
		setIsOpen(false);
	}

	const deadlineStatus = getDeadlineStatus();
	const formattedDeadline = deadlineDate
		? format(new Date(deadlineDate), 'dd MMM yyyy HH:mm', {
				locale: currentLocale,
			})
		: task.deadline
			? format(new Date(task.deadline), 'dd MMM yyyy HH:mm', {
					locale: currentLocale,
				})
			: null;

	const selectedDeadline: Date = deadlineDate
		? new Date(deadlineDate)
		: task.deadline
			? new Date(task.deadline)
			: new Date();

	if (!task.deadline && variantTrigger === 'description') {
		return null;
	}

	return (
		<div className="flex flex-col gap-2">
			{variantTrigger === 'description' && (
				<h3 className="text-sm font-medium">{t('Tugatish muddati')}</h3>
			)}

			<DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
				{variantTrigger === 'quadrangle' ? (
					<DropdownMenuTrigger
						disabled={updateCardDeadline.isPending}
						className="flex w-full items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:brightness-90 disabled:opacity-50 disabled:pointer-events-none"
					>
						<Clock className="w-4 h-4" />
						{t('Muddati')}
					</DropdownMenuTrigger>
				) : (
					<DropdownMenuTrigger asChild>
						<Button
							variant="outline"
							size="sm"
							className={cn(
								'text-sm font-medium',
								isDeadlineOverdue() &&
									'border border-grey-500 bg-red-50 text-red-700 hover:bg-red-100',
							)}
						>
							<CalendarIcon className="w-3 h-3 mr-1" />
							{formattedDeadline}
							{deadlineStatus && (
								<span className={cn('ml-1 text-xs', deadlineStatus.color)}>
									({deadlineStatus.text})
								</span>
							)}
						</Button>
					</DropdownMenuTrigger>
				)}

				<DropdownMenuContent
					side={isMobile ? 'bottom' : 'right'}
					align={isMobile ? 'start' : 'center'}
					className="w-auto rounded-lg p-0 lg:max-h-[36rem] max-h-[20rem] lg:overflow-y-hidden overflow-y-auto"
					onWheelCapture={(e) => e.stopPropagation()}
				>
					<div className="flex items-center justify-between px-3 py-2 border-b">
						<span className="font-semibold text-sm">{t('Tugatish muddati')}</span>
						<button
							type="button"
							className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
							onClick={() => setIsOpen(false)}
						>
							<X className="w-4 h-4" />
						</button>
					</div>

					<div className="p-3 space-y-3">
						<DropdownMenuGroup className="flex flex-col gap-3">
							<div className="flex items-center justify-center">
								<DateTimePicker24Calendar
									date={selectedDeadline}
									handleDateSelect={(date) => setDeadline(date as Date)}
									calendarDisabled={cannotSetBeforeToday}
									containerClassName="w-full h-full border rounded-md p-2"
								/>
							</div>

							<DropdownMenuSub>
								<DropdownMenuSubTrigger className="w-full justify-between px-2 py-1.5 text-sm hover:bg-accent cursor-pointer rounded-md">
									<span className="text-sm font-medium">{t('Tezkor tanlov')}</span>
									<ChevronDown className="w-4 h-4" />
								</DropdownMenuSubTrigger>
								<DropdownMenuPortal>
									<DropdownMenuSubContent className="w-48">
										{presetOptions.map((preset) => (
											<button
												type="button"
												key={preset.label}
												className={cn(
													'w-full text-left px-2 py-1.5 text-sm rounded-sm hover:bg-accent',
													selectedPreset === preset.label && 'bg-accent',
												)}
												onClick={() => handlePresetSelect(preset)}
											>
												<div className="flex flex-col">
													<span>{preset.label}</span>
													{preset.description && (
														<span className="text-xs text-muted-foreground">
															{preset.description}
														</span>
													)}
												</div>
											</button>
										))}
									</DropdownMenuSubContent>
								</DropdownMenuPortal>
							</DropdownMenuSub>

							{deadlineDate && (
								<div className="px-3 py-2 bg-muted rounded-md space-y-0.5">
									<p className="text-xs text-muted-foreground">{t('Tanlangan sana')}</p>
									<p className="text-sm font-semibold">{formattedDeadline}</p>
								</div>
							)}
						</DropdownMenuGroup>
					</div>

					<div className="flex gap-2 px-3 py-2.5 border-t">
						<Button
							variant="destructive"
							onClick={() => handleDeadlineUpdate(null)}
							size="sm"
							className="flex-1"
							title={
								task?.deadline ? t("Muddatni o'chirish") : t('Tanlashni bekor qilish')
							}
							disabled={updateCardDeadline.isPending || !selectedDeadline}
						>
							{t('Bekor qilish')}
						</Button>
						<Button
							variant="secondary"
							onClick={() => handleDeadlineUpdate(deadlineDate as string)}
							size="sm"
							className="flex-1"
							disabled={updateCardDeadline.isPending || deadlineDate === task.deadline}
						>
							{t('Saqlash')}
						</Button>
					</div>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
