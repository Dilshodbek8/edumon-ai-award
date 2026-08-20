import type { ComponentType } from 'react';
import type {
	ClearIndicatorProps,
	ContainerProps,
	ControlProps,
	DropdownIndicatorProps,
	GroupBase,
	GroupHeadingProps,
	GroupProps,
	IndicatorsContainerProps,
	IndicatorSeparatorProps,
	InputProps,
	LoadingIndicatorProps,
	MenuListProps,
	MenuProps,
	MultiValueGenericProps,
	MultiValueProps,
	MultiValueRemoveProps,
	NoticeProps,
	OptionProps,
	PlaceholderProps,
	SingleValueProps,
	ValueContainerProps,
} from 'react-select';

export type SelectComponents<
	Option,
	IsMulti extends boolean,
	Group extends GroupBase<Option>,
> = {
	ClearIndicator: ComponentType<ClearIndicatorProps<Option, IsMulti, Group>>;
	Control: ComponentType<ControlProps<Option, IsMulti, Group>>;
	DropdownIndicator: ComponentType<
		DropdownIndicatorProps<Option, IsMulti, Group>
	> | null;
	Group: ComponentType<GroupProps<Option, IsMulti, Group>>;
	GroupHeading: ComponentType<GroupHeadingProps<Option, IsMulti, Group>>;
	IndicatorsContainer: ComponentType<
		IndicatorsContainerProps<Option, IsMulti, Group>
	>;
	IndicatorSeparator: ComponentType<
		IndicatorSeparatorProps<Option, IsMulti, Group>
	> | null;
	Input: ComponentType<InputProps<Option, IsMulti, Group>>;
	LoadingIndicator: ComponentType<LoadingIndicatorProps<Option, IsMulti, Group>>;
	Menu: ComponentType<MenuProps<Option, IsMulti, Group>>;
	MenuList: ComponentType<MenuListProps<Option, IsMulti, Group>>;
	LoadingMessage: ComponentType<NoticeProps<Option, IsMulti, Group>>;
	NoOptionsMessage: ComponentType<NoticeProps<Option, IsMulti, Group>>;
	MultiValue: ComponentType<MultiValueProps<Option, IsMulti, Group>>;
	MultiValueContainer: ComponentType<
		MultiValueGenericProps<Option, IsMulti, Group>
	>;
	MultiValueLabel: ComponentType<MultiValueGenericProps<Option, IsMulti, Group>>;
	MultiValueRemove: ComponentType<MultiValueRemoveProps<Option, IsMulti, Group>>;
	Option: ComponentType<OptionProps<Option, IsMulti, Group>>;
	Placeholder: ComponentType<PlaceholderProps<Option, IsMulti, Group>>;
	SelectContainer: ComponentType<ContainerProps<Option, IsMulti, Group>>;
	SingleValue: ComponentType<SingleValueProps<Option, IsMulti, Group>>;
	ValueContainer: ComponentType<ValueContainerProps<Option, IsMulti, Group>>;
};
