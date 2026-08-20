import { MinimalTiptapEditor, Separator } from '@esm-front/shared-ui';
import type { FC } from 'react';
import useUserStore from '../../../../../../store/useUserDataStore';
import type { FormElementInstance } from '../../../Builder/_components/FormElements';

interface PreviewContentProps {
	content: FormElementInstance[];
	values: Record<string, any>;
}

const FieldWrapper: FC<{
	id: string;
	label?: string;
	required?: boolean;
	children?: React.ReactNode;
}> = ({ id, label, required, children }) => (
	<ul key={id}>
		<li className="flex items-center justify-between border-b pb-2 text-base">
			{label && (
				<span className="truncate font-medium">
					{label}
					{required && <span className="text-red-500">*</span>}
				</span>
			)}
			{children || <span className="truncate">{children}</span>}
		</li>
	</ul>
);

const PreviewContent: FC<PreviewContentProps> = ({ content, values }) => {
	const { userData } = useUserStore();
	return (
		<div className="flex h-full w-full flex-col py-2 gap-4">
			{content.map((element) => {
				const { id, type, extraAttributes } = element;
				const currentValue = values[id];

				switch (type) {
					case 'SpacerField':
						return <div key={id} className="h-2" />;

					case 'SeparatorField':
						return <Separator key={id} />;

					case 'CourseSelectField':
					case 'SocialLinksField':
					case 'StandardCommentField':
						return null;

					case 'ParagraphField':
						return (
							<div key={id} className="my-2">
								{extraAttributes?.text}
							</div>
						);

					case 'NovelEditorField':
						return (
							<div key={id} className="my-2 border-b pb-2 overflow-y-auto max-h-96">
								<FieldWrapper
									id={id}
									label={extraAttributes?.label}
									required={extraAttributes?.required}
								/>
								<MinimalTiptapEditor
									organizationId={userData?.active_org_id}
									value={currentValue}
									hideToolbar
									readOnly
								/>
							</div>
						);

					default:
						return (
							<FieldWrapper
								key={id}
								id={id}
								label={extraAttributes?.label}
								required={extraAttributes?.required}
							>
								<span className="truncate">{currentValue}</span>
							</FieldWrapper>
						);
				}
			})}
		</div>
	);
};

export default PreviewContent;
