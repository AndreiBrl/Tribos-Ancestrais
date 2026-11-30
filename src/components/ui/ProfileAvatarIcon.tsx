interface ProfileAvatarIconProps {
	size?: number;
}

export function ProfileAvatarIcon({ size = 20 }: ProfileAvatarIconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M12 2.8 L19.2 7.2 V14.2 C19.2 17.8 16.1 20.5 12 21.8 C7.9 20.5 4.8 17.8 4.8 14.2 V7.2 L12 2.8 Z" />
			<path d="M12 7.4 L14.8 11.4 L12 15.4 L9.2 11.4 Z" />
			<circle cx="12" cy="11.4" r="1.1" fill="currentColor" stroke="none" />
		</svg>
	);
}
