import type { FC } from 'react';

export interface ISocial {
	readonly backgroundColor: string;
	readonly name: string;
	readonly addToYourSocialProfileLink: string;
	readonly shareYourPageToLink: string;
	readonly icon: FC<{
		readonly className?: string | undefined;
		readonly color?: string | undefined;
		readonly height?: string | number | undefined;
		readonly width?: string | number | undefined;
	}>;
}
