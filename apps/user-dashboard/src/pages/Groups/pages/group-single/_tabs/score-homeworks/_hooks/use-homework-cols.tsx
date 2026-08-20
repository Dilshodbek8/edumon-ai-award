import {
	StudentNameCell,
	type ExtendedColumnDef,
	cn,
} from '@esm-front/shared-ui';
import type { StudentAttendance } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import type { CellContext, HeaderContext } from '@tanstack/react-table';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { ExtendedColumnType } from '../../..';
import CancelLectureNotify, {
	getCanceledLectureNotifyFeedback,
} from '../../../_shared/components/cancel-lecture-notify';
import { getStatusColor } from '../../../_shared/constants/lesson-date-colors';
import useAttendanceDaysStore from '../../../_shared/store/useAttendanceDaysStore';
import { formatDateAttendanceLecture } from '../../../_shared/utils/format-date-smart';
import { isCancelledOrMoved } from '../../../_shared/utils/is-lecture-canceled';

const useHomeworkColumns = () => {
	const { t } = useTranslation();
	const tableScrollRef = useRef<HTMLButtonElement | null>(null);
	const { days } = useAttendanceDaysStore();
	const formattedCurrentDate = formatDateLocal(new Date());
	const { formattedAttendanceDates } = days || {};
	const location = useLocation();

	const navigate = useNavigate();
	const dynamicDates = Object.keys(days?.formattedAttendanceDates || {});

	useEffect(() => {
		if (tableScrollRef.current) {
			tableScrollRef.current.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
				inline: 'center',
			});
		}
	}, [tableScrollRef]);

	const handleHeaderClick = useCallback(
		(
			header: HeaderContext<ExtendedColumnType, string>,
			key: string,
			homeworkId: string,
		) => {
			const rowModel = header.column?.getFacetedRowModel();
			const rowModelRows = rowModel?.rows;

			const foundRow = rowModelRows?.find((row) => {
				return !!row?.original[key];
			});

			if (foundRow) {
				navigate(
					`${location.pathname}?activeContent=homeworks&reviewHomework=${homeworkId}`,
				);
			}
		},
		[navigate, location.pathname],
	);

	const columns = useMemo(() => {
		const baseColumns: ExtendedColumnDef<ExtendedColumnType, string>[] = [
			{
				cellId: '0',
				accessorKey: 'order',
				header: 'Nº',
				width: 30,
				fixed: 'left',
				cell: ({ row }) => row.index + 1,
			},
			{
				cellId: '1',
				accessorKey: 'student',
				header: t('Talabalar'),
				width: 200,
				fixed: 'left',
				cell: ({ row }) => {
					const student = row.original?.student?.student;
					return (
						<StudentNameCell
							firstName={student?.first_name}
							lastName={student?.last_name}
						/>
					);
				},
			},

			...dynamicDates.map((key, i) => {
				const cellId = i + 2;
				const formattedAttendanceDates = days?.formattedAttendanceDates[key];
				const isDisabled = isCancelledOrMoved(
					formattedAttendanceDates?.status as string,
				);
				const statusColor = getStatusColor(formattedAttendanceDates, key);

				if (formattedAttendanceDates) {
					// If it's not during the attendance period, if it's not a student
					if (key !== formattedCurrentDate) {
						return {
							accessorKey: key,
							header: (header: HeaderContext<ExtendedColumnType, string>) => {
								return (
									<div className="flex w-full flex-col items-center justify-center text-center">
										<button
											onClick={() => {
												if (isDisabled) return;
												handleHeaderClick(header, key, formattedAttendanceDates?.id);
											}}
											disabled={isDisabled}
											type="button"
											className={cn(
												'flex w-full cursor-pointer items-center justify-center',
											)}
											style={{ color: statusColor }}
										>
											{formatDateAttendanceLecture(key)}
										</button>
										{isDisabled && (
											<CancelLectureNotify
												fallback={getCanceledLectureNotifyFeedback(
													formattedAttendanceDates.status!,
												)}
												description={formattedAttendanceDates.description!}
											/>
										)}
									</div>
								);
							},
							cellId: `${cellId}`,
							width: 100,
							cell: ({ row }: CellContext<ExtendedColumnType, string>) => {
								const score = (row.original[key] as StudentAttendance)
									?.score_for_homework;
								if (row?.original) {
									return (
										<span className="flex w-full items-center justify-center">
											<span
												className={cn(
													'flex h-6 items-center justify-center rounded-full border bg-secondary px-2 py-0.5',
													score ? 'w-auto' : 'w-6',
												)}
											>
												{score}
											</span>
										</span>
									);
								}

								return (
									<span className="flex w-full items-center justify-center">
										<span className="flex h-6 w-6 rounded-full border bg-secondary" />
									</span>
								);
							},
						};
					}

					// If this student is present in the class
					return {
						accessorKey: key,
						header: (header: HeaderContext<ExtendedColumnType, string>) => {
							return (
								<button
									type="button"
									onClick={() => {
										handleHeaderClick(header, key, formattedAttendanceDates?.id);
									}}
									style={{ color: statusColor }}
									className="flex w-full cursor-pointer items-center justify-center"
									ref={tableScrollRef}
								>
									{formatDateAttendanceLecture(key)}
								</button>
							);
						},
						cellId: `${cellId}`,
						width: 160,
						cell: ({ row }: CellContext<ExtendedColumnType, string>) => {
							const date = row.original?.[key] as StudentAttendance | null;
							if (!date) {
								return (
									<span className="flex w-full items-center justify-center">
										<span className="flex h-6 w-6 rounded-full border-2 bg-secondary" />
									</span>
								);
							}
							return (
								<div className="flex w-full items-center justify-center">
									<div
										className={cn(
											'flex h-6 items-center justify-center rounded-full border bg-secondary px-2 py-0.5',
											{
												'w-full': (row.original[key] as StudentAttendance)
													?.score_for_homework,
												'w-6': !(row.original[key] as StudentAttendance)
													?.score_for_homework,
											},
										)}
									>
										{(row.original[key] as StudentAttendance)?.score_for_homework}
									</div>
								</div>
							);
						},
					};
				}

				return {
					accessorKey: key,
					header: () => {
						return (
							<button
								className="flex w-full cursor-pointer items-center justify-center"
								type="button"
								onClick={() => {
									toast.error(t('Bu kun uchun yoqlama yaratilmagan'));
								}}
								style={{ color: statusColor }}
							>
								{formatDateAttendanceLecture(key)}
							</button>
						);
					},
					cellId: `${cellId}`,
					width: 100,
					cell: () => {
						return (
							<span className="flex w-full items-center justify-center">
								<span className="flex h-6 w-6 rounded-full border bg-secondary" />
							</span>
						);
					},
				};
			}),
		];

		return [...baseColumns];
	}, [t, formattedAttendanceDates, tableScrollRef]);

	return columns;
};

export default useHomeworkColumns;
