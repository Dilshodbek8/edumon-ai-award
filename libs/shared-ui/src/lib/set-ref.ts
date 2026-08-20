import type { PossibleRef } from './utils';

/**
 * Set a given ref to a given value.
 * This utility takes care of different types of refs: callback refs and RefObject(s).
 *
 * @param ref - The ref to set.
 * @param value - The value to set the ref to.
 */
export function setRef<T>(ref: PossibleRef<T>, value: T): void {
	if (typeof ref === 'function') {
		ref(value);
	} else if (ref !== null && ref !== undefined) {
		if ('current' in ref) {
			(ref as React.MutableRefObject<T>).current = value;
		}
	}
}
