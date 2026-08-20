import { cn } from '@esm-front/shared-ui';
import type { SectionType } from '@esm-front/shared/types';
import { useState } from 'react';
import SectionHeader from './section-header';

type Props = {
	section: SectionType;
	className?: string;
};

export default function SectionPreview({ section, className }: Props) {
	const [addForm, setAddForm] = useState<boolean>(false);
	const [_isOpen, setIsOpen] = useState<boolean>(false);
	return (
		<div
			className={cn(
				'relative flex h-[47px] w-[294px] flex-col justify-between rounded-md border border-veil bg-white px-2 pb-2 dark:bg-card ',
				className,
			)}
		>
			<div>
				<SectionHeader
					section={section}
					addForm={{ addForm, setAddForm }}
					setIsOpen={setIsOpen}
					key={`${section.order}-${section.id}`}
				/>
			</div>
		</div>
	);
}
