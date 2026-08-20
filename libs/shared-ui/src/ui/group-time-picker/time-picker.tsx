import * as React from 'react';
import { TimePickerInput } from './time-picker-input';

interface TimePickerDemoProps {
	date: string | undefined;
	setDate: (date: string | undefined) => void;
	id?: string;
}

export const GroupTimePicker = React.forwardRef<
	HTMLInputElement,
	TimePickerDemoProps
>(({ date, setDate, id }, forwardedRef) => {
	const minuteRef = React.useRef<HTMLInputElement>(null);
	const hourRef = React.useRef<HTMLInputElement>(null);
	const secondRef = React.useRef<HTMLInputElement>(null);

	React.useImperativeHandle(
		forwardedRef,
		() => hourRef.current as HTMLInputElement,
	);

	return (
		<div className="flex items-center gap-0.5">
			<TimePickerInput
				id={id}
				picker="hours"
				date={date}
				setDate={setDate}
				ref={hourRef}
				onRightFocus={() => minuteRef.current?.focus()}
				onLeftFocus={() => hourRef.current?.focus()}
			/>
			:
			<TimePickerInput
				picker="minutes"
				id="minutes"
				date={date}
				setDate={setDate}
				ref={minuteRef}
				onLeftFocus={() => hourRef.current?.focus()}
				onRightFocus={() => secondRef.current?.focus()}
			/>
		</div>
	);
});

GroupTimePicker.displayName = 'GroupTimePicker';
