import { Button, cn, Input, Label, PhoneInput } from '@esm-front/shared-ui';
import type { FormResponse } from '@esm-front/shared/types';
import { Trash2 } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface DefaultFieldsProps {
	allowToDelete?: boolean;
	form: FormResponse;
	className?: string;
}

interface StandardFieldProps {
	label: string;
	children: React.ReactNode;
	onRemove?: () => void;
	allowToDelete?: boolean;
	isPending?: boolean;
	isRequired?: boolean;
}

const StandardField: React.FC<StandardFieldProps> = React.memo(
	({
		label,
		children,
		onRemove,
		allowToDelete = true,
		isPending = false,
		isRequired,
	}) => (
		<div className="relative flex h-full w-full flex-col rounded-md border text-foreground hover:cursor-pointer">
			{allowToDelete && onRemove && (
				<div className="bg-red-500">
					<div className="absolute right-0 z-10 h-full">
						<Button
							onClick={onRemove}
							disabled={isPending}
							variant="destructive"
							className="flex h-full justify-center rounded-md rounded-l-none border text-primary-foreground"
						>
							<Trash2 className="h-6 w-6" />
						</Button>
					</div>
				</div>
			)}
			<div className={cn('h-28 p-4', allowToDelete && onRemove && 'pr-16')}>
				<div className="flex w-full flex-col gap-2">
					<Label>
						{label}
						{isRequired && <span className="text-red-500">*</span>}
					</Label>
					{children}
				</div>
			</div>
		</div>
	),
);

export const DefaultFields: React.FC<DefaultFieldsProps> = React.memo(
	({ className }) => {
		const { t } = useTranslation();

		return (
			<div
				className={cn(
					'flex w-full flex-col items-center justify-center gap-4 p-1',
					className,
				)}
			>
				<StandardField isRequired label={`${t('Ismi')}`} allowToDelete={false}>
					<Input readOnly placeholder={t('Ismingizni kiriting')} />
				</StandardField>

				<StandardField isRequired label={`${t('Familiya')}`} allowToDelete={false}>
					<Input readOnly placeholder={t('Familiyangizni kiriting')} />
				</StandardField>

				<StandardField isRequired label={`${t('Tel')}`} allowToDelete={false}>
					<PhoneInput readOnly />
				</StandardField>
			</div>
		);
	},
);

DefaultFields.displayName = 'DefaultFields';
