import type { ISocial } from '@esm-front/shared/interface';
import { ChartIcon } from './chart-icon';
import { CircleAlertIcon } from './circle-alert';
import { Cloud } from './cloud';
import { CrownIcon } from './crown-icon';
import { DatePickerIcon } from './date-picker-icon';
import { DiscordLogo } from './discord-logo';
import { ExternalLink3 } from './external-link';
import { FacebookLogo } from './facebook-logo';
import { FileMinusIcon } from './file-minus';
import { GroupsIcon } from './groups-icon';
import { InstagramLogo } from './instagram-logo';
import { LinkedInLogo } from './linkedin-logo';
import { PinterestLogo } from './pinterest-logo';
import { SnapchatLogo } from './snapchat-logo';
import { TumblrLogo } from './tumblr-logo';
import { VectorDown } from './vector-down';
import { VectorUp } from './vector-up';
import { ViewBoards } from './view-boards';

export * from './logo';
export * from './upload-excel-temple';
export {
	ChartIcon,
	CircleAlertIcon,
	Cloud,
	CrownIcon,
	DatePickerIcon,
	DiscordLogo,
	ExternalLink3,
	FacebookLogo,
	FileMinusIcon,
	GroupsIcon,
	InstagramLogo,
	LinkedInLogo,
	PinterestLogo,
	SnapchatLogo,
	TumblrLogo,
	VectorDown,
	VectorUp,
	ViewBoards,
};

export function getSocials(pageLink: string): ReadonlyArray<ISocial> {
	return [
		{
			icon: FacebookLogo,
			name: 'Facebook',
			backgroundColor: '#1877F2',
			addToYourSocialProfileLink: `https://www.facebook.com/sharer.php?u=${pageLink}`,
			shareYourPageToLink: 'https://www.facebook.com',
		},
		{
			icon: InstagramLogo,
			name: 'Instagram',
			backgroundColor: '#7818F2',
			addToYourSocialProfileLink: 'https://www.instagram.com/accounts/edit/',
			shareYourPageToLink: 'https://www.instagram.com/accounts/edit',
		},
		{
			icon: SnapchatLogo,
			name: 'Snapchat',
			backgroundColor: '#FFFC00',
			addToYourSocialProfileLink: 'https://www.snapchat.com/download',
			shareYourPageToLink: 'https://www.snapchat.com',
		},
		{
			icon: TumblrLogo,
			name: 'Tumblr',
			backgroundColor: '#303D4D',
			addToYourSocialProfileLink: 'https://www.tumblr.com/new/link',
			shareYourPageToLink: '',
		},
		{
			icon: DiscordLogo,
			name: 'Discord',
			backgroundColor: '#5865F2',
			addToYourSocialProfileLink: 'https://discord.com/channels/@me',
			shareYourPageToLink: '',
		},
		{
			icon: PinterestLogo,
			name: 'Pinterest',
			backgroundColor: '#CB1F27',
			addToYourSocialProfileLink: 'https://www.pinterest.com/settings/',
			shareYourPageToLink: 'https://www.pinterest.com/settings',
		},
		{
			icon: LinkedInLogo,
			name: 'Linkedin',
			backgroundColor: '#0A66C2',
			addToYourSocialProfileLink: `https://www.linkedin.com/sharing/share-offsite/?url=${pageLink}`,
			shareYourPageToLink: 'https://www.linkedin.com',
		},
	];
}
