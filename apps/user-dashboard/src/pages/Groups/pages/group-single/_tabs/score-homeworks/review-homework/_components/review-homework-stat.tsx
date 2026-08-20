import { Card, CardContent, CardHeader, CardTitle } from '@esm-front/shared-ui';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly submitted: number;
	readonly total: number;
	readonly stats: {
		title: string;
		value: string;
		unit: string;
	}[];
}

export default function AssignmentStat({ submitted, total, stats }: Props) {
	const percentage = (submitted / total) * 100;
	const { t } = useTranslation();

	return (
		<Card className="w-full md:max-w-sm max-w-full">
			<CardHeader className="pb-5">
				<CardTitle className="font-semibold text-xl">
					{t("Talaba uyga vazifalar ro'yhati")}
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="flex flex-col items-center gap-8">
					<div className="relative h-48 w-48 flex-shrink-0">
						<CircularProgress value={percentage} />
						<div className="absolute inset-0 flex flex-col items-center justify-center text-center">
							<span className="font-semibold text-4xl">
								{submitted}/{total}
							</span>
							<span className="space-y-4 text-muted-foreground text-sm">
								{t('Umumiy vazifalar')}
							</span>
						</div>
					</div>

					<div className="grid lg:grid-cols-2 md:gap-4 gap-1 grid-cols-1">
						{stats.map((stat, index) => (
							<StatBox
								key={index}
								title={stat.title}
								value={stat.value}
								unit={stat.unit}
							/>
						))}
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

function CircularProgress({ value }: { value: number }) {
	const circumference = 2 * Math.PI * 45; // 45 is the radius
	const strokeDashoffset = circumference - (value / 100) * circumference;

	return (
		<svg className="h-full w-full" viewBox="0 0 100 100">
			<circle
				className="text-gray-200 dark:text-gray-800"
				strokeWidth="10"
				stroke="currentColor"
				fill="transparent"
				r="45"
				cx="50"
				cy="50"
			/>
			<circle
				className="text-purple-500"
				strokeWidth="10"
				strokeDasharray={circumference}
				strokeDashoffset={strokeDashoffset}
				strokeLinecap="round"
				stroke="currentColor"
				fill="transparent"
				r="45"
				cx="50"
				cy="50"
				style={{
					transformOrigin: 'center',
					transform: 'rotate(-90deg)',
					transition: 'stroke-dashoffset 0.5s ease',
				}}
			/>
		</svg>
	);
}

function StatBox({
	title,
	value,
	unit,
}: {
	title: string;
	value: string;
	unit: string;
}) {
	return (
		<div className="flex flex-col items-center rounded-lg border bg-gray-50 p-4 dark:bg-background">
			<h3 className="text-gray-500 text-sm">{title}</h3>
			<p className="font-semibold text-lg">
				{formatNumberWithSpace(Number(value))}&nbsp;
				<span className="font-normal">{unit}</span>
			</p>
		</div>
	);
}
