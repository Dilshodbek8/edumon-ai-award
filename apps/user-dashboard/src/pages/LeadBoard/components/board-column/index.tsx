import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element';
import { unsafeOverflowAutoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/unsafe-overflow/element';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import type { DragLocationHistory } from '@atlaskit/pragmatic-drag-and-drop/dist/types/internal-types';
import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { preserveOffsetOnSource } from '@atlaskit/pragmatic-drag-and-drop/element/preserve-offset-on-source';
import { setCustomNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/element/set-custom-native-drag-preview';
import {
	handleApiError,
	useLeadBoardControllerCreateLeadBoardSection,
} from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import type { LeadColumnType } from '@esm-front/shared/types';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import invariant from 'tiny-invariant';
import { queryClient } from '../../../../main';
import useUserStore from '../../../../store/useUserDataStore';
import { useLeadDragingConfig } from '../../context/board-flow';
import {
	getColumnData,
	isCardData,
	isCardDropTargetData,
	isColumnData,
	isDraggingACard,
	isDraggingAColumn,
	isDraggingALead,
	isShallowEqual,
	type TSectionData,
} from '../../utils';
import ColumnDropdownActions from '../board-column-actions';
import { SectionShadow } from '../display-lead-section';
import AddNewColumnsTrigger from '../insert-columns';
import useLeadBoardData from '../store/useLeadBoardData';
import { idle, stateStyles, type TColumnState } from './types';

type Props = {
	children: ReactNode;
	column: LeadColumnType;
	columnIndex: number;
};

export default function BoardColumn({ children, column, columnIndex }: Props) {
	const { t } = useTranslation();
	const [addForm, setAddForm] = useState<boolean>(false);

	const outerFullHeightRef = useRef<HTMLDivElement | null>(null);
	const headerRef = useRef<HTMLDivElement | null>(null);
	const innerRef = useRef<HTMLDivElement | null>(null);

	const { userData } = useUserStore();
	const [state, setState] = useState<TColumnState>(idle);
	const { setColumns } = useLeadBoardData();
	const { settings } = useLeadDragingConfig();

	const { mutateAsync, isPending } =
		useLeadBoardControllerCreateLeadBoardSection({
			mutation: {
				onSuccess: (res) => {
					const typedLeadboardResult = res as unknown as {
						data: LeadColumnType[];
					};
					queryClient.invalidateQueries({ queryKey: ['lead-board'] });
					setColumns(typedLeadboardResult?.data);
					toast.success(t("Bo'lim muvaffaqiyatli qo'shildi"));
				},
				onError: (error) => handleApiError(error),
			},
		});

	function addNewSection(section_name: string) {
		mutateAsync({
			data: {
				branch_id: userData?.active_branch_id as string,
				title: section_name,
				lead_list_id: column?.id,
			},
		});
	}

	useEffect(() => {
		const outer = outerFullHeightRef.current;
		const header = headerRef.current;
		const inner = innerRef.current;
		invariant(outer);
		invariant(header);
		invariant(inner);
		const data = getColumnData({ column, columnIndex });

		function setIsCardOver({
			data,
			location,
		}: {
			data: TSectionData;
			location: DragLocationHistory;
		}) {
			const innerMost = location.current.dropTargets[0];
			const isOverChildCard = Boolean(
				innerMost && isCardDropTargetData(innerMost.data),
			);

			const proposed: TColumnState = {
				type: 'is-card-over',
				dragging: data.rect,
				isOverChildCard,
			};
			setState((current) => {
				if (isShallowEqual(proposed, current)) {
					return current;
				}
				return proposed;
			});
		}

		return combine(
			draggable({
				element: header,
				getInitialData: () => data,
				onGenerateDragPreview({ source, location, nativeSetDragImage }) {
					const data = source.data;

					invariant(isColumnData(data));
					setCustomNativeDragPreview({
						nativeSetDragImage,
						getOffset: preserveOffsetOnSource({
							element: header,
							input: location.current.input,
						}),
						render({ container }) {
							// Simple drag preview generation: just cloning the current element.
							// Not using react for this.
							const rect = outer.getBoundingClientRect();
							const preview = outer.cloneNode(true);
							invariant(preview instanceof HTMLElement);
							preview.style.width = `${rect.width}px`;
							preview.style.height = `${rect.height}px`;

							container.appendChild(preview);
						},
					});
				},
				onDragStart() {
					setState({ type: 'is-dragging' });
				},
				onDrop() {
					setState(idle);
				},
			}),
			dropTargetForElements({
				element: outer,
				getData: () => data,
				canDrop({ source }) {
					return (
						isDraggingACard({ source }) ||
						isDraggingAColumn({ source }) ||
						isDraggingALead({ source })
					);
				},
				getIsSticky: () => true,
				onDragStart({ source, location }) {
					if (isCardData(source.data)) {
						setIsCardOver({ data: source.data, location });
					}
				},
				onDragEnter({ source, location }) {
					if (isCardData(source.data)) {
						setIsCardOver({ data: source.data, location });
						return;
					}

					if (isColumnData(source.data) && source.data.column.id !== column.id) {
						setState({ type: 'is-column-over' });
					}
				},
				onDropTargetChange({ source, location }) {
					if (isCardData(source.data)) {
						setIsCardOver({ data: source.data, location });
						return;
					}
				},
				onDragLeave({ source }) {
					if (isColumnData(source.data) && source.data.column.id === column.id) {
						return;
					}
					setState(idle);
				},
				onDrop() {
					setState(idle);
				},
			}),
			autoScrollForElements({
				canScroll({ source }) {
					return isDraggingACard({ source }) || isDraggingALead({ source });
				},
				getConfiguration: () => ({
					maxScrollSpeed: settings.columnScrollSpeed,
				}),
				element: outer,
			}),
			unsafeOverflowAutoScrollForElements({
				element: outer,
				getConfiguration: () => ({
					maxScrollSpeed: settings.columnScrollSpeed,
				}),
				canScroll({ source }) {
					if (!settings.isOverElementAutoScrollEnabled) {
						return false;
					}

					if (!settings.isOverflowScrollingEnabled) {
						return false;
					}

					return isDraggingACard({ source }) || isDraggingALead({ source });
				},
				getOverflow() {
					return {
						forTopEdge: {
							top: 1000,
							bottom: 1000,
						},
						forBottomEdge: {
							bottom: 1000,
							top: 1000,
						},
					};
				},
			}),
		);
	}, [column]);

	return (
		<div
			className={cn(
				`no-scrollbar flex w-80 h-full flex-shrink-0 cursor-grab flex-col overflow-y-scroll rounded-xl border border-r bg-veil px-3 dark:bg-accent order-[${
					column?.order
				}] ${stateStyles[state.type]} overflow-auto`,
			)}
			{...{ 'data-block-board-panning': true }}
			ref={outerFullHeightRef}
		>
			<div ref={innerRef}>
				<div
					className={`sticky top-0 z-20 bg-veil py-4 dark:bg-accent ${
						stateStyles[state.type]
					}`}
					ref={headerRef}
				>
					<ColumnDropdownActions
						column={column}
						addForm={{ addForm, setAddForm }}
						key={`${column.id}${column.order}`}
					/>
				</div>

				<AddNewColumnsTrigger
					addForm={{ addForm, setAddForm }}
					onClick={(title) => addNewSection(title)}
					isCreating={isPending}
				/>

				<div className="flex h-full flex-col gap-4 ">
					{children}
					{state.type === 'is-card-over' && !state.isOverChildCard ? (
						<SectionShadow dragging={state.dragging} sectionId="shadow" type="top" />
					) : null}
				</div>
			</div>
		</div>
	);
}
