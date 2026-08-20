import { Separator } from '@esm-front/shared-ui';
import type React from 'react';
import {
	type FormElementInstance,
	FormElements,
} from '../../../Builder/_components/FormElements';
import {
	StaticCommentField,
	StaticCourseField,
	StaticNameField,
	StaticPhoneField,
	StaticSurnameField,
} from '../static-fields';
import { FieldCard } from './field-card';

interface UnifiedFormRendererProps {
	readonly content: FormElementInstance[];
	readonly formValues: React.MutableRefObject<{ [key: string]: string }>;
	readonly formErrors: React.MutableRefObject<{ [key: string]: boolean }>;
	readonly submitValue: (key: string, value: string) => void;
}

const UnifiedFormRenderer: React.FC<UnifiedFormRendererProps> = ({
	content,
	formValues,
	formErrors,
	submitValue,
}: UnifiedFormRendererProps) => {
	let q = 0;
	const next = () => ++q;

	return (
		<div className="flex w-full flex-col gap-3.5 sm:gap-5">
			<StaticNameField questionNumber={next()} />
			<StaticSurnameField questionNumber={next()} />
			<StaticPhoneField questionNumber={next()} />

			{content?.map((element) => {
				if (element.type === 'CourseSelectField') {
					return (
						<StaticCourseField
							key={element.id}
							properties={element}
							questionNumber={next()}
						/>
					);
				}

				if (element.type === 'StandardCommentField') {
					return (
						<StaticCommentField
							key={element.id}
							properties={element}
							questionNumber={next()}
						/>
					);
				}

				if (element.type === 'SeparatorField') {
					return (
						<div key={element.id} className="py-2">
							<Separator />
						</div>
					);
				}

				if (element.type === 'SpacerField') {
					return (
						<div
							key={element.id}
							style={{ height: `${element?.extraAttributes?.height}` }}
						/>
					);
				}

				if (element.type === 'ParagraphField' || element.type === 'SubTitleField') {
					const FormElement = FormElements[element.type].formComponent;
					return (
						<div key={element.id} className="px-1 py-1">
							<FormElement elementInstance={element} submitValue={submitValue} />
						</div>
					);
				}

				const FormElement = FormElements[element.type].formComponent;
				return (
					<FieldCard key={element.id} number={next()}>
						<FormElement
							elementInstance={element}
							submitValue={submitValue}
							isInvalid={formErrors.current[element.id]}
							defaultValue={formValues.current[element.id]}
						/>
					</FieldCard>
				);
			})}
		</div>
	);
};

export default UnifiedFormRenderer;
