import {
	type Edge,
	attachClosestEdge,
	extractClosestEdge,
} from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import type { DragLocationHistory } from '@atlaskit/pragmatic-drag-and-drop/dist/types/internal-types';
import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { preserveOffsetOnSource } from '@atlaskit/pragmatic-drag-and-drop/element/preserve-offset-on-source';
import { setCustomNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/element/set-custom-native-drag-preview';
import {
	type CreateGroupFromLeadsDto,
	StudentStatusInGroup,
	handleApiError,
	useLeadBoardControllerCreateGroupFromLeads,
} from '@esm-front/shared';
import { Form, cn } from '@esm-front/shared-ui';
import type { SectionType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import invariant from 'tiny-invariant';
import { z } from 'zod';
import useUserStore from '../../../../store/useUserDataStore';
import useRefreshLeadBoard from '../../hooks/useRefreshLeadBoard';
import {
	type TLeadData,
	getCardData,
	getCardDropTargetData,
	isCardData,
	isDraggingACard,
	isDraggingALead,
	isLeadData,
	isLeadDropTargetData,
	isShallowEqual,
} from '../../utils';
import { LeadShadow, dragPreviewTiltClass } from '../entity';
import EntAddToGroup from '../entity-drawer/ent-assign-group';
import AddNewSectionForm from './components/create-lead-form';
import SectionHead from './components/section-header';
import SectionPreview from './components/section-preview';

type Props = {
	section: SectionType;
	columnId: string;
	index: number;
	children: ReactNode;
	columnIndex: number;
};

type TCardState =
	| { type: 'idle' }
	| { type: 'is-dragging'; rect: DOMRect }
	| { type: 'is-dragging-and-left-self'; rect: DOMRect }
	| { type: 'is-section-over' }
	| { type: 'is-over'; dragging: DOMRect; closestEdge: Edge }
	| { type: 'is-lead-over'; dragging: DOMRect; isOverChildLead: boolean }
	| { type: 'preview'; container: HTMLElement; dragging: DOMRect };
const idle: TCardState = { type: 'idle' };

const outerStyles: { [Key in TCardState['type']]?: string } = {
	// While dragging, the section card is hidden and its slot is filled by a grey
	// placeholder (Trello-style). Using `display:none` rather than returning
	// `null` keeps the draggable element mounted so it keeps receiving drag
	// events for the duration of the drag.
	'is-dragging-and-left-self': 'hidden',
	'is-dragging': 'hidden',
};

interface SectionShadowProps {
	sectionId: string;
	type: 'top' | 'bottom';
	dragging: DOMRect;
}

export function SectionShadow({ sectionId, type }: SectionShadowProps) {
	const shadowRef = useRef<HTMLDivElement>(null);
	const [height, setHeight] = useState(0);

	useEffect(() => {
		if (shadowRef.current) {
			setHeight(47);
		}
		if (!shadowRef.current) {
			setHeight(0);
		}
		return;
	}, [shadowRef]);

	return (
		<div
			ref={shadowRef}
			className="flex h-[47px] w-full items-center justify-center rounded-sm"
			key={`${sectionId}-shadow-${type}`}
		>
			<div
				className="w-full rounded-sm border-2 border-dotted border-slate-500/50 bg-slate-600/40 transition-all duration-500"
				style={{ height: `${height}px` }}
			/>
		</div>
	);
}

export default function EntSectionDisplay({
	section,
	index,
	children,
	columnId,
	columnIndex,
}: Props) {
	const outerRef = useRef<HTMLDivElement | null>(null);
	const innerRef = useRef<HTMLDivElement | null>(null);
	const { t } = useTranslation();
	const refreshLeadBoard = useRefreshLeadBoard();
	const [addForm, setAddForm] = useState<boolean>(false);
	const [state, setState] = useState<TCardState>(idle);
	const [isOpen, setIsOpen] = useState<boolean>(false);
	const createMutationGroup = useLeadBoardControllerCreateGroupFromLeads();
	const { userData } = useUserStore();

	const formSchema = z.object({
		group_id: z.string({ required_error: t('Majburiy maydon') }),
		status: z.nativeEnum(StudentStatusInGroup, {
			required_error: t('Majburiy maydon'),
		}),
		start_date: z.date().optional(),
	});

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		mode: 'onChange',
	});

	const onSubmit = (data: z.infer<typeof formSchema>) => {
		const payload: CreateGroupFromLeadsDto = {
			created_by: userData?.worker_id!,
			group_id: data?.group_id,
			status_in_group: data?.status as StudentStatusInGroup,
			section_id: section?.id,
			started_date: data?.start_date?.toISOString() as string,
		};

		createMutationGroup.mutateAsync(
			{ data: payload },
			{
				onSuccess: () => {
					refreshLeadBoard({
						onSuccess: () => {
							setIsOpen(false);
							toast.success(t('Guruh yaratildi'));
						},
					});
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	function setIsLeadOver({
		data,
		location,
	}: {
		data: TLeadData;
		location: DragLocationHistory;
	}) {
		const innerMost = location.current.dropTargets[0];

		const isOverChildLead = Boolean(
			innerMost && isLeadDropTargetData(innerMost.data),
		);

		const proposed: TCardState = {
			type: 'is-lead-over',
			dragging: data.rect,
			isOverChildLead,
		};

		// optimization - don't update state if we don't need to.
		setState((current) => {
			if (isShallowEqual(proposed, current)) {
				return current;
			}
			return proposed;
		});
	}

	useEffect(() => {
		const outer = outerRef.current;
		invariant(outer);

		return combine(
			draggable({
				element: outer,
				getInitialData: ({ element }) =>
					getCardData({
						section,
						columnId,
						rect: element.getBoundingClientRect(),
					}),
				onGenerateDragPreview({ location, source, nativeSetDragImage }) {
					const data = source.data;

					invariant(isCardData(data));
					setCustomNativeDragPreview({
						nativeSetDragImage,
						getOffset: preserveOffsetOnSource({
							element: outer,
							input: location.current.input,
						}),
						render({ container }) {
							// Demonstrating using a react portal to generate a preview
							setState({
								type: 'preview',
								container,
								dragging: outer.getBoundingClientRect(),
							});
						},
					});
				},
				onDragStart() {
					setState({ type: 'is-dragging', rect: outer.getBoundingClientRect() });
				},
				onDrop() {
					setState(idle);
				},
			}),
			dropTargetForElements({
				element: outer,
				getIsSticky: () => true,
				canDrop({ source }) {
					return isDraggingACard({ source }) || isDraggingALead({ source });
				},
				getData: ({ element, input }) => {
					const data = getCardDropTargetData({
						section,
						columnId,
						columnIndex,
						sectionId: section.id,
						sectionIndex: index,
					});
					return attachClosestEdge(data, {
						element,
						input,
						allowedEdges: ['top', 'bottom'],
					});
				},
				onDragEnter({ source, self, location }) {
					if (isCardData(source.data)) {
						if (source.data.section.id === section.id) {
							return;
						}
						const closestEdge = extractClosestEdge(self.data);
						if (!closestEdge) {
							return;
						}

						setState({
							type: 'is-lead-over',
							dragging: source.data.rect,
							isOverChildLead: true,
						});
						return;
					}

					if (isLeadData(source.data)) {
						setIsLeadOver({ data: source.data, location });
						return;
					}
				},
				onDrag({ source, self }) {
					if (isCardData(source.data)) {
						if (source.data.section.id === section.id) {
							return;
						}
						const closestEdge = extractClosestEdge(self.data);
						if (!closestEdge) {
							return;
						}
						// Optimization - Don't update react state if we don't need to.
						const proposed: TCardState = {
							type: 'is-over',
							dragging: source.data.rect,
							closestEdge,
						};

						setState((current) => {
							if (isShallowEqual(proposed, current)) {
								return current;
							}
							return proposed;
						});
						return;
					}
				},

				onDropTargetChange({ source, location }) {
					if (isLeadData(source.data)) {
						setIsLeadOver({ data: source.data, location });
						return;
					}
				},

				onDragLeave({ source }) {
					if (!isCardData(source.data)) {
						setState({ type: 'idle' });
						return;
					}
					if (source.data.section.id === section.id) {
						// This section is the one being dragged: keep it collapsed as a
						// grey placeholder for the rest of the drag instead of restoring it.
						setState({
							type: 'is-dragging-and-left-self',
							rect: source.data.rect,
						});
						return;
					}
					setState(idle);
				},

				onDrop() {
					setState({ type: 'idle' });
				},
			}),
		);
	}, [section]);

	return (
		<>
			{state.type === 'is-over' && state.closestEdge === 'top' ? (
				<SectionShadow
					dragging={state.dragging}
					sectionId={section.id}
					type="top"
				/>
			) : null}
			{/* Trello-style source placeholder: a grey hole where the lifted section was. */}
			{state.type === 'is-dragging' ||
			state.type === 'is-dragging-and-left-self' ? (
				<div
					className="w-full rounded-md bg-slate-200 dark:bg-slate-800"
					style={{ height: state.rect.height }}
				/>
			) : null}
			<div
				className={cn(
					'relative flex w-full flex-col justify-between rounded-md border bg-white px-2 pb-2 dark:bg-card',
					outerStyles[state.type],
				)}
				ref={outerRef}
			>
				<div ref={innerRef}>
					<SectionHead
						section={section}
						addForm={{ addForm, setAddForm }}
						setIsOpen={setIsOpen}
						key={`${section.order}-${section.id}`}
					/>

					{addForm && (
						<AddNewSectionForm section={section} addForm={{ setAddForm, addForm }} />
					)}

					{isOpen && (
						<Form {...form}>
							<EntAddToGroup
								title={t("Mijozlarni guruhga qo'shish")}
								isOpen={isOpen}
								onSubmit={form.handleSubmit(onSubmit)}
								setIsOpen={setIsOpen}
								requestStates={{
									isSuccess: createMutationGroup?.isSuccess,
									isError: createMutationGroup?.isError,
									isPending: createMutationGroup?.isPending,
								}}
							/>
						</Form>
					)}
					<div className="flex h-full flex-col gap-1">
						{children}
						{state.type === 'is-lead-over' &&
						!state.isOverChildLead &&
						!(section.leads.length > 0) &&
						!section.is_locked ? (
							<LeadShadow dragging={state.dragging} />
						) : null}
					</div>
				</div>
			</div>

			{state.type === 'is-over' && state.closestEdge === 'bottom' ? (
				<SectionShadow
					dragging={state.dragging}
					sectionId={section.id}
					type="bottom"
				/>
			) : null}

			{state.type === 'preview'
				? (createPortal(
						<SectionPreview section={section} className={dragPreviewTiltClass} />,
						state.container,
					) as React.ReactPortal)
				: null}
		</>
	);
}
