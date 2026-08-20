import { Badge, Card, CardContent, cn } from '@esm-front/shared-ui';
import { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import type { StudentGroupAssignmentType } from '@esm-front/shared/types';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { BookA, ClipboardList, FileText, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { routePaths } from '../../../../routes/route-paths';
import type { TLectureStatus } from '../../types';

const HOMEWORK_TYPE_CONFIG: Record<
	HomeworkThemeCreationDto,
	{ Icon: typeof FileText; colorClass: string }
> = {
	[HomeworkThemeCreationDto.TEXT]: {
		Icon: FileText,
		colorClass: 'text-amber-600',
	},
	[HomeworkThemeCreationDto.TEST]: {
		Icon: ClipboardList,
		colorClass: 'text-blue-600',
	},
	[HomeworkThemeCreationDto.FILE]: {
		Icon: Upload,
		colorClass: 'text-green-600',
	},
	[HomeworkThemeCreationDto.VOCABULARY]: {
		Icon: BookA,
		colorClass: 'text-purple-600',
	},
};

const getHomeworkLabel = (
	type: HomeworkThemeCreationDto,
	t: (key: string) => string,
): string => {
	switch (type) {
		case HomeworkThemeCreationDto.TEXT:
			return t('Matn');
		case HomeworkThemeCreationDto.TEST:
			return t('Test');
		case HomeworkThemeCreationDto.FILE:
			return t('Fayl');
		case HomeworkThemeCreationDto.VOCABULARY:
			return t("Lug'at");
	}
};

interface Props {
	readonly status: TLectureStatus;
	readonly subModule: StudentGroupAssignmentType;
	readonly themeIndex: number;
	readonly subModuleIndex: number;
}

const StatusBadge = ({
	status,
	score,
}: {
	status: NonNullable<TLectureStatus>;
	score?: number;
}) => (
	<div className="absolute top-2 right-2 z-10">
		<Badge
			variant="outline"
			className={cn(
				'flex items-center text-sm gap-1 px-2 py-1',
				status.badgeColor,
			)}
		>
			{status.icon}
			<span className="text-sm font-medium">{status.message}</span>
			{score ? (
				<span className="text-sm">{formatNumberWithSpace(score)}</span>
			) : null}
		</Badge>
	</div>
);

export function LectureSubModuleCard({ status, subModule }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { id: groupId } = useParams<{ id: string }>();

	const typeConfig = subModule.homework?.type
		? HOMEWORK_TYPE_CONFIG[subModule.homework.type]
		: null;

	const handleCardClick = () => {
		navigate(
			`${routePaths.groups}/${groupId}/homeworks/${subModule.id}?hasSubmitted=${subModule.has_submitted}`,
		);
	};

	return (
		<Card
			onClick={handleCardClick}
			className="relative cursor-pointer bg-muted/50 overflow-hidden transition-all duration-200"
		>
			{status && <StatusBadge status={status} score={subModule.score} />}

			<CardContent className="flex min-h-40 flex-col items-center justify-center pt-8 pb-4">
				{typeConfig && subModule.homework?.type && (
					<>
						<typeConfig.Icon
							className={cn('h-12 w-12 mb-2', typeConfig.colorClass)}
						/>
						<span className="text-sm font-medium text-muted-foreground">
							{getHomeworkLabel(subModule.homework.type, t)}
						</span>
					</>
				)}
			</CardContent>
		</Card>
	);
}
