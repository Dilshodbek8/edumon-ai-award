import { cn } from '../../lib/utils';

interface CustomFileIconProps {
	className?: string;
}

export const ImageFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#50E6FF"
				stroke="#0078D4"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#076EAA" />
			<path
				d="M13.75 17.5C15.1307 17.5 16.25 16.3807 16.25 15C16.25 13.6193 15.1307 12.5 13.75 12.5C12.3693 12.5 11.25 13.6193 11.25 15C11.25 16.3807 12.3693 17.5 13.75 17.5Z"
				fill="#FFCA28"
			/>
			<path
				d="M10 30L15 22.5L20 27.5L27.5 17.5L32.5 25V32.5H10V30Z"
				fill="#C7E8F7"
				stroke="#0078D4"
				strokeWidth="1.5"
				strokeMiterlimit="10"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);

export const PdfFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#FF5252"
				stroke="#C41E3A"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#C41E3A" />
			<path
				d="M12 20.5V27.5M12 20.5H16C17.1 20.5 18 21.4 18 22.5C18 23.6 17.1 24.5 16 24.5H12M22 20.5V27.5M22 24C22 25.66 23.34 27 25 27H26M26 27C27.66 27 29 25.66 29 24C29 22.34 27.66 21 26 21H25C23.34 21 22 22.34 22 24M26 27V21"
				stroke="white"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);

export const WordFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#4285F4"
				stroke="#0D47A1"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#0D47A1" />
			<path
				d="M12 20L15 28M15 28L18 20M15 28L15 20M22 20V28M22 20H28M22 24H27"
				stroke="white"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);

export const ExcelFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#33C481"
				stroke="#107C41"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#107C41" />
			<path
				d="M14 20L19 28M19 20L14 28M24 20V28M24 20H30M24 24H29"
				stroke="white"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);

export const PowerPointFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#FF8F6B"
				stroke="#D24726"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#D24726" />
			<path
				d="M13 20V28M13 20H18C19.1 20 20 20.9 20 22V23C20 24.1 19.1 25 18 25H13M25 20V28M25 20H30C31.1 20 32 20.9 32 22V26C32 27.1 31.1 28 30 28H25"
				stroke="white"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);

export const CodeFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#9C27B0"
				stroke="#6A1B9A"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#6A1B9A" />
			<path
				d="M15 22L12 24L15 26M25 22L28 24L25 26M22 20L18 28"
				stroke="white"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);

export const AudioFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#FFC107"
				stroke="#FF8F00"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#FF8F00" />
			<path
				d="M20 17V25M20 25C20 26.66 18.66 28 17 28C15.34 28 14 26.66 14 25C14 23.34 15.34 22 17 22C18.66 22 20 23.34 20 25ZM20 17C23.31 17 26 19.69 26 23V25"
				stroke="white"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);

export const VideoFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#FF4081"
				stroke="#C2185B"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#C2185B" />
			<path
				d="M15 20H20C21.1 20 22 20.9 22 22V26C22 27.1 21.1 28 20 28H15C13.9 28 13 27.1 13 26V22C13 20.9 13.9 20 15 20Z"
				fill="white"
				stroke="white"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M22 24L27 20V28L22 24Z"
				fill="white"
				stroke="white"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);

export const ArchiveFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#795548"
				stroke="#5D4037"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#5D4037" />
			<rect x="15" y="15" width="10" height="3" rx="1" fill="white" />
			<rect x="15" y="20" width="10" height="3" rx="1" fill="white" />
			<rect x="15" y="25" width="10" height="3" rx="1" fill="white" />
		</svg>
	</div>
);

export const DefaultFileIcon = ({ className }: CustomFileIconProps) => (
	<div className={cn('relative h-10 w-10 flex-shrink-0', className)}>
		<svg
			viewBox="0 0 40 40"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className="h-full w-full"
		>
			<path
				d="M32.5 37.5H7.5C6.12 37.5 5 36.38 5 35V5C5 3.62 6.12 2.5 7.5 2.5H25L35 12.5V35C35 36.38 33.88 37.5 32.5 37.5Z"
				fill="#E0E0E0"
				stroke="#757575"
				strokeWidth="1.5"
				strokeMiterlimit="10"
			/>
			<path d="M25 2.5V12.5H35L25 2.5Z" fill="#757575" />
			<path
				d="M13 20H27M13 24H27M13 28H21"
				stroke="#757575"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);
