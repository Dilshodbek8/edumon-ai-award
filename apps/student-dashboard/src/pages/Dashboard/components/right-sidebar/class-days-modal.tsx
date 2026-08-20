import {
	Badge,
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@esm-front/shared-ui';
import type { StudentClassDaysType } from '@esm-front/shared/types';
import { Clock, Minus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ClassDaysDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	classDays: StudentClassDaysType[];
	classDayOptions: { label: string; value: string }[];
}

export function ClassDaysDialog({
	open,
	onOpenChange,
	classDays,
	classDayOptions,
}: ClassDaysDialogProps) {
	const { t } = useTranslation();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>{t('Dars kunlari')}</DialogTitle>
				</DialogHeader>

				<div className="max-h-[60vh] overflow-y-auto pr-1">
					<div className="space-y-3 my-4">
						{classDays.map((day) => (
							<div key={day.id} className="p-3 border rounded-lg">
								<div className="flex items-center gap-2 mb-2">
									<Badge variant="outline" className="font-normal">
										{classDayOptions.find((option) => option.value === day?.day)?.label}
									</Badge>
								</div>
								<div className="flex items-center gap-1 text-muted-foreground">
									<Clock className="h-3.5 w-3.5" />
									<span className="text-sm">{day?.start_time}</span>
									<Minus className="h-3 w-3" />
									<span className="text-sm">{day?.end_time}</span>
								</div>
							</div>
						))}
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
