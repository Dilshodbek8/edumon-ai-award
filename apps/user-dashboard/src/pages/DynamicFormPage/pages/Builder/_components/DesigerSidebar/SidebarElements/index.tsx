import { Button, cn } from '@esm-front/shared-ui';
import type { FormResponse } from '@esm-front/shared/types';
import { SearchXIcon } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import useDesigner from '../../../_hooks/useDesigner';
import { FormElements } from '../../FormElements';
import SidebarBtnElement from '../SidebarButtonElement';

interface FormElementsSidebarProps {
	isCollapsed: boolean;
	form: FormResponse;
	searchQuery: string;
	setSearchQuery: (query: string) => void;
}

export function FormElementsSidebar({
	isCollapsed,
	searchQuery,
	setSearchQuery,
	form,
}: FormElementsSidebarProps) {
	const { t } = useTranslation();

	const { elements } = useDesigner();

	const filteredElements = useMemo(() => {
		const allElements = Object.values(FormElements);

		// Apply search filter if query exists
		const searchFilteredElements = searchQuery
			? allElements.filter((element) =>
					element.designerBtnElement?.label
						.toLowerCase()
						.includes(searchQuery.toLowerCase()),
				)
			: allElements;

		// Determine disabled state more efficiently
		return searchFilteredElements.map((element) => ({
			...element,
			// Disable element if its type already exists in current elements
			// Add specific logic for courseSelect and comment fields
			disabled:
				(element.type === 'CourseSelectField' &&
					elements?.some((e) => e.type === 'CourseSelectField')) ||
				(element.type === 'StandardCommentField' &&
					elements?.some((e) => e.type === 'StandardCommentField')),
		}));
	}, [searchQuery, elements]);

	return (
		<div
			data-collapsed={isCollapsed}
			className="group flex flex-col gap-4 py-2 data-[collapsed=true]:py-2"
		>
			<div
				className={cn(
					'flex grid-cols-2 flex-wrap gap-2 md:grid',
					'group-[[data-collapsed=true]]:justify-center group-[[data-collapsed=true]]:px-2',
				)}
			>
				{filteredElements.length > 0 ? (
					filteredElements.map((element) => (
						<SidebarBtnElement
							key={element.type}
							formElement={element}
							disabled={element.disabled}
							form={form}
						/>
					))
				) : searchQuery ? (
					<div className="col-span-2 flex h-[calc(100vh-200px)] w-full flex-col items-center justify-center space-y-4 p-6 text-muted-foreground">
						<div className="rounded-full bg-secondary/50 p-4">
							<SearchXIcon className="h-12 w-12 text-primary" />
						</div>
						<div className="space-y-2 text-center">
							<h2 className="font-medium text-foreground text-xl">
								{t('Hech qanday natijalar topilmadi')}
							</h2>
							<p className="text-muted-foreground text-sm">
								{t('Sizning qidiruvingiz uchun')} <code>"{searchQuery}"</code>
								&nbsp;
								{t('natijalar topilmadi')}
							</p>
						</div>
						<Button
							variant="outline"
							size="md"
							onClick={() => setSearchQuery('')}
							className="flex items-center gap-2"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="lucide lucide-brush-cleaning-icon lucide-brush-cleaning"
							>
								<path d="m16 22-1-4" />
								<path d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1" />
								<path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z" />
								<path d="m8 22 1-4" />
							</svg>
							{t('Qidiruvni tozalash')}
						</Button>
					</div>
				) : null}
			</div>
		</div>
	);
}
