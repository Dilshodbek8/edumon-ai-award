import { Input, InputGroupInput } from '@esm-front/shared-ui';
import {
	type ChangeEvent,
	type ComponentProps,
	type FocusEvent,
	forwardRef,
	useCallback,
	useEffect,
	useRef,
	useState,
} from 'react';

const DEFAULT_DELAY = 400;

/**
 * Internal hook — keeps a responsive local string, but only forwards the
 * value to `onChange` after `delay`ms of inactivity. Also syncs back when
 * the external value changes (e.g. the form is reset / cleared).
 */
function useDebouncedLocalString(
	value: string | undefined,
	onChange: (v: string) => void,
	delay = DEFAULT_DELAY,
) {
	const [local, setLocal] = useState(value ?? '');
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const lastEmittedRef = useRef(value ?? '');
	const localRef = useRef(local);
	localRef.current = local;

	// Sync when the external value changes without a local edit (reset/clear).
	useEffect(() => {
		const next = value ?? '';
		if (next !== lastEmittedRef.current) {
			setLocal(next);
			lastEmittedRef.current = next;
		}
	}, [value]);

	// Clear any pending timer on unmount.
	useEffect(
		() => () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		},
		[],
	);

	const handle = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const next = event.target.value;
			setLocal(next);
			if (timerRef.current) clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => {
				lastEmittedRef.current = next;
				onChange(next);
			}, delay);
		},
		[onChange, delay],
	);

	// Flush any pending value immediately — used on blur so quick
	// submit-after-typing scenarios don't drop the last keystrokes.
	const flush = useCallback(() => {
		if (timerRef.current) {
			clearTimeout(timerRef.current);
			timerRef.current = null;
		}
		if (localRef.current !== lastEmittedRef.current) {
			lastEmittedRef.current = localRef.current;
			onChange(localRef.current);
		}
	}, [onChange]);

	return { local, handle, flush };
}

type InputProps = ComponentProps<typeof Input>;
type InputGroupInputProps = ComponentProps<typeof InputGroupInput>;

interface DebouncedInputProps
	extends Omit<InputProps, 'onChange' | 'value' | 'defaultValue'> {
	value?: string;
	onValueChange: (value: string) => void;
	delay?: number;
}

export const DebouncedInput = forwardRef<HTMLInputElement, DebouncedInputProps>(
	({ value, onValueChange, delay, onBlur, ...props }, ref) => {
		const { local, handle, flush } = useDebouncedLocalString(
			value,
			onValueChange,
			delay,
		);
		const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
			flush();
			onBlur?.(event);
		};
		return (
			<Input
				ref={ref}
				{...props}
				value={local}
				onChange={handle}
				onBlur={handleBlur}
			/>
		);
	},
);
DebouncedInput.displayName = 'DebouncedInput';

interface DebouncedInputGroupInputProps
	extends Omit<InputGroupInputProps, 'onChange' | 'value' | 'defaultValue'> {
	value?: string;
	onValueChange: (value: string) => void;
	delay?: number;
}

export const DebouncedInputGroupInput = forwardRef<
	HTMLInputElement,
	DebouncedInputGroupInputProps
>(({ value, onValueChange, delay, onBlur, ...props }, ref) => {
	const { local, handle, flush } = useDebouncedLocalString(
		value,
		onValueChange,
		delay,
	);
	const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
		flush();
		onBlur?.(event);
	};
	return (
		<InputGroupInput
			ref={ref}
			{...props}
			value={local}
			onChange={handle}
			onBlur={handleBlur}
		/>
	);
});
DebouncedInputGroupInput.displayName = 'DebouncedInputGroupInput';
