import type { ComponentChildren } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import './participants.css'

type Profile = {
	github?: string
	homepage?: string
	linkedin?: string
	mastodon?: string
	matrix?: string
	name: string
	photoThumbnail?: string
	pronouns?: string
}

type PublicProfilesResponse =
	| Profile[]
	| {
			profiles: Profile[]
			nonPublicRegistrations: number
	  }

const PARTICIPANTS_URL =
	'https://ruj56hpsooydu4jmctx5u7gdra0mbszw.lambda-url.eu-north-1.on.aws/?codefreeze=2027'

export const Participants = ({
	children,
}: {
	children?: ComponentChildren
}): preact.JSX.Element => {
	const [profiles, setProfiles] = useState<Profile[]>([])
	const [nonPublicRegistrations, setNonPublicRegistrations] = useState(0)
	const [total, setTotal] = useState<number | null>(null)

	useEffect(() => {
		void (async (): Promise<void> => {
			try {
				const res = await fetch(PARTICIPANTS_URL)
				const response = (await res.json()) as PublicProfilesResponse
				// The API used to respond with a plain array of profiles.
				// The count of registrations without a public profile is only
				// available in the newer response format.
				if (Array.isArray(response)) {
					setProfiles(response.sort((a, b) => a.name.localeCompare(b.name)))
					setTotal(response.length)
				} else {
					setProfiles(
						[...response.profiles].sort((a, b) => a.name.localeCompare(b.name)),
					)
					setNonPublicRegistrations(response.nonPublicRegistrations)
					setTotal(response.profiles.length + response.nonPublicRegistrations)
				}
			} catch (error: unknown) {
				console.error(error)
			}
		})()
	}, [])

	return (
		<>
			<h2 id="participants">
				Participants{total !== null ? `: ${total}` : ''}
			</h2>
			{children}
			<section id="participants-container" class="participants">
				{profiles.map((profile) => (
					<Participant key={profile.name} profile={profile} />
				))}
				{nonPublicRegistrations > 0 && (
					<NonPublicRegistrations count={nonPublicRegistrations} />
				)}
			</section>
		</>
	)
}

const Participant = ({ profile }: { profile: Profile }): preact.JSX.Element => (
	<div class="participant">
		<img
			class="avatar"
			src={profile.photoThumbnail ?? '/images/avatar.jpg'}
			alt={profile.name}
		/>
		<h3>
			{profile.name}
			{profile.pronouns !== undefined && profile.pronouns !== '' && (
				<small>
					<br />
					{profile.pronouns}
				</small>
			)}
		</h3>
		<nav>
			{profile.homepage !== undefined && profile.homepage !== '' && (
				<ProfileLink
					icon={<i class="fas fa-home"></i>}
					href={profile.homepage}
					title={`Homepage of ${profile.name}`}
				/>
			)}
			{profile.linkedin !== undefined && profile.linkedin !== '' && (
				<ProfileLink
					icon={<i class="fab fa-linkedin"></i>}
					href={profile.linkedin}
					title={`${profile.name}'s LinkedIn profile`}
				/>
			)}
			{profile.mastodon !== undefined && profile.mastodon !== '' && (
				<ProfileLink
					icon={<img src="/logos/mastodon.svg" alt="mastodon" class="icon" />}
					href={profile.mastodon}
					title={`${profile.name} on Mastodon`}
				/>
			)}
			{profile.matrix !== undefined && profile.matrix !== '' && (
				<ProfileLink
					icon={<img src="/logos/matrix.svg" alt="matrix" class="icon" />}
					href={profile.matrix}
					title={`${profile.name} on Matrix`}
				/>
			)}
			{profile.github !== undefined && profile.github !== '' && (
				<ProfileLink
					icon={<i class="fab fa-github"></i>}
					href={profile.github}
					title={`${profile.name} on GitHub`}
				/>
			)}
		</nav>
	</div>
)

const NonPublicRegistrations = ({
	count,
}: {
	count: number
}): preact.JSX.Element => (
	<div class="participant">
		<span
			class="hidden-avatar"
			role="img"
			aria-label={`${count} participants without a public profile`}
		>
			<i class="fas fa-user"></i>
			<span class="count">+{count}</span>
		</span>
		<h3>
			+{count} more
			<small>
				<br />
				without a public profile
			</small>
		</h3>
	</div>
)

const ProfileLink = ({
	href,
	title,
	icon,
}: {
	href: string
	title: string
	icon: ComponentChildren
}): preact.JSX.Element => (
	<a href={href} target="_blank" rel="noopener noreferrer" title={title}>
		{icon}
	</a>
)
