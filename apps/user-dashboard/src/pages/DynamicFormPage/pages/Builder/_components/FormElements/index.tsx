import type { ElementType, FC } from 'react';
import type { Control, FieldValues } from 'react-hook-form';
import { CheckboxFieldFormElement } from '../widgets/CheckboxField';
import { CommentFieldFormElement } from '../widgets/CommentField';
import { CourseSelectFieldElement } from '../widgets/CourseSelect';
import { DateFieldFormElement } from '../widgets/DateField';
import { EmailFieldFormElement } from '../widgets/EmailField';
import { NovelEditorFieldFormElement } from '../widgets/NovelEditorField';
import { NumberFieldFormElement } from '../widgets/NumberField';
import { ParagraphFieldFormElement } from '../widgets/ParagraphField';
import { SelectFieldFormElement } from '../widgets/SelectField';
import { SeparatorFieldFormElement } from '../widgets/SeparatorField';
import { SocialLinksFormElement } from '../widgets/SocialLinksFields';
import { SpacerFieldFormElement } from '../widgets/SpacerField';
import { SubTitleFieldFormElement } from '../widgets/SubTitleField';
import { SwitchFieldFormElement } from '../widgets/SwitchFieldFormElement';
import { TextAreaFormElement } from '../widgets/TextAreaField';
import { TextFieldFormElement } from '../widgets/TextField';

export type ElementsType =
	| 'TextField'
	| 'ParagraphField'
	| 'SeparatorField'
	| 'SpacerField'
	| 'NumberField'
	| 'DateField'
	| 'SelectField'
	| 'CheckboxField'
	| 'SubTitleField'
	| 'TextAreaField'
	| 'CourseSelectField'
	| 'SocialLinksField'
	| 'NovelEditorField'
	| 'StandardCommentField'
	| 'EmailField'
	| 'SwitchField';

export type SubmitFunction = (key: string, value: string) => void;

export type FormElement = {
	type: ElementsType;

	construct: (id: string) => FormElementInstance;

	designerBtnElement: {
		icon: ElementType;
		label: string;
	};

	designerComponent: FC<{
		elementInstance: FormElementInstance;
	}>;
	formComponent: FC<{
		elementInstance: FormElementInstance;
		submitValue?: SubmitFunction;
		isInvalid?: boolean;
		defaultValue?: string;
		control?: Control<FieldValues, any>;
	}>;
	propertiesComponent: FC<{
		elementInstance: FormElementInstance;
	}>;

	validate: (formElement: FormElementInstance, currentValue: string) => boolean;
};

export type FormElementInstance = {
	id: string;
	type: ElementsType;
	extraAttributes?: Record<string, any>;
};

export type FormAdditionalAttributes = {
	showCommentField: boolean;
	showCourseField: boolean;
};

type FormElementsType = {
	[key in ElementsType]: FormElement;
};
export const FormElements: FormElementsType = {
	TextField: TextFieldFormElement,
	ParagraphField: ParagraphFieldFormElement,
	SeparatorField: SeparatorFieldFormElement,
	SpacerField: SpacerFieldFormElement,
	NumberField: NumberFieldFormElement,
	DateField: DateFieldFormElement,
	SelectField: SelectFieldFormElement,
	CheckboxField: CheckboxFieldFormElement,
	SubTitleField: SubTitleFieldFormElement,
	TextAreaField: TextAreaFormElement,
	CourseSelectField: CourseSelectFieldElement,
	SocialLinksField: SocialLinksFormElement,
	NovelEditorField: NovelEditorFieldFormElement,
	StandardCommentField: CommentFieldFormElement,
	EmailField: EmailFieldFormElement,
	SwitchField: SwitchFieldFormElement,
};
