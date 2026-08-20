import type { StudentActivenessType } from '@esm-front/shared/types';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { StudentActivenessCard } from './student-activeness-card';
import { StudentActivenessCardSkeleton } from './student-activeness-card-skeleton';
import { StudentActivenessEmpty } from './student-activeness-empty';

interface StudentActivenessListProps {
	readonly items: ReadonlyArray<StudentActivenessType> | undefined;
	readonly isLoading: boolean;
	readonly skeletonCount: number;
}

export const StudentActivenessList: FC<StudentActivenessListProps> = ({
	items,
	isLoading,
	skeletonCount,
}) => {
	const { t } = useTranslation();

	if (isLoading) {
		return (
			<div
				role="status"
				aria-busy="true"
				aria-label={t('Yuklanmoqda')}
				className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full"
			>
				{Array.from({ length: skeletonCount }).map((_, i) => (
					<StudentActivenessCardSkeleton key={i} />
				))}
			</div>
		);
	}

	if (!items || items.length === 0) {
		return <StudentActivenessEmpty />;
	}

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
			{items.map((item) => (
				<StudentActivenessCard key={item.id} activeness={item} />
			))}
		</div>
	);
};
