import { DynamicFieldDefinitionControllerFindAllTargetEntity } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import DynamicFieldBuilder from '../../../../components/dynamic-definition-fields/dynamic-field-builder';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import DossierField from './dossier-field';

interface DossierCardProps {
	definitions: Array<DynamicFieldDefinitionControllerFindOneDtoType> | undefined;
	isLoading?: boolean;
	className?: string;
}

/**
 * Dynamic-fields section for the student form. Flat card matching the
 * surrounding form sections — heading + "add field" button + a two-column
 * grid of inputs.
 */
export default function DossierCard({
	definitions,
	isLoading,
	className,
}: DossierCardProps) {
	const { t } = useTranslation();
	const hasFields = (definitions?.length ?? 0) > 0;

	return (
		<div
			className={cn(
				'my-4 flex flex-col gap-4 rounded-xl border bg-veil p-4',
				className,
			)}
		>
			<div className="flex items-center justify-between gap-3">
				<h3 className="font-medium text-foreground text-sm">
					{t('Dinamik maydonlar')}
				</h3>
				<DynamicFieldBuilder
					targetEntity={DynamicFieldDefinitionControllerFindAllTargetEntity.STUDENT}
				/>
			</div>

			{isLoading ? (
				<DossierSkeleton />
			) : !hasFields ? (
				<DossierEmpty />
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					{definitions?.map((def, idx) => (
						<DossierField key={def.id} definition={def} index={idx} />
					))}
				</div>
			)}
		</div>
	);
}

function DossierSkeleton() {
	return (
		<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
			{[0, 1, 2, 3].map((i) => (
				<div key={i} className="flex animate-pulse flex-col gap-1.5">
					<div className="h-3 w-24 rounded bg-muted/70" />
					<div className="h-9 rounded-md bg-muted/50" />
				</div>
			))}
		</div>
	);
}

function DossierEmpty() {
	const { t } = useTranslation();
	return (
		<p className="rounded-lg border border-dashed bg-background/60 px-4 py-5 text-center text-muted-foreground text-sm">
			{t(
				"Hali dinamik maydon yo'q. Yangi maydon qo'shish uchun yuqoridagi tugmadan foydalaning.",
			)}
		</p>
	);
}
