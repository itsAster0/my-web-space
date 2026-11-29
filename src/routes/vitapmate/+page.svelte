<script lang="ts">
	const play = 'https://play.google.com/store/apps/details?id=com.vitap_pal.app';

	const shots = [
		{ src: 'timetable', alt: 'Today’s classes with rooms and a countdown' },
		{ src: 'attendance', alt: 'Attendance for each course' },
		{ src: 'marks', alt: 'Marks for each assessment' },
		{ src: 'planner', alt: 'Grade planner for a target CGPA' },
		{ src: 'outing', alt: 'Outing requests' },
		{ src: 'wrapped', alt: 'Semester Wrapped' }
	];

	const groups = [
		{
			title: 'Classes',
			items: [
				'Today’s classes with the room, your attendance and how long until each one starts.',
				'Attendance for each course, with a calendar of every class.',
				'An attendance calculator that tells you how many classes you can miss, or must attend, to stay at 75%.',
				'Course pages with classes, files and the course plan.'
			]
		},
		{
			title: 'Exams and results',
			items: [
				'Exam dates, times, venues and seats, in order.',
				'Every assessment and the total for each course.',
				'Grade history, CGPA and a planner for the grades you need.'
			]
		},
		{
			title: 'Campus',
			items: [
				'The academic calendar with holidays and exam days.',
				'Apply for, cancel and open general and weekend outings.',
				'Biometric in and out times for any day.'
			]
		},
		{
			title: 'Around the app',
			items: [
				'Notifications when something changes on VTOP.',
				'Sign-in codes filled in from your Gmail or a forwarding address.',
				'A home-screen widget and lock-screen updates on Android 16.',
				'Share your timetable and grades as a PDF, or your semester as a Wrapped story.'
			]
		}
	];
</script>

<svelte:head>
	<title>Vitap Mate</title>
	<meta
		name="description"
		content="Your VTOP timetable, attendance, marks, exams and outings, even offline."
	/>
</svelte:head>

<section class="hero">
	<img class="icon" src="/vitapmate/icon.png" alt="Vitap Mate icon" width="96" height="96" />
	<p class="eyebrow">For VIT-AP students</p>
	<h1>Your VTOP in one fast app</h1>
	<p class="sub">
		Timetable, attendance, marks, grades, exams and outings, saved on your phone so they open straight
		away, even offline.
	</p>
	<a class="cta" href={play} rel="noopener">Get it on Google Play</a>
</section>

<section class="shots" aria-label="Screenshots">
	{#each shots as s (s.src)}
		<img src="/vitapmate/{s.src}.webp" alt={s.alt} width="540" height="960" loading="lazy" />
	{/each}
</section>

<section class="grid">
	{#each groups as g (g.title)}
		<div class="card">
			<h2>{g.title}</h2>
			<ul>
				{#each g.items as item (item)}
					<li>{item}</li>
				{/each}
			</ul>
		</div>
	{/each}
</section>

<section class="card lead">
	<h2>Your data stays with you</h2>
	<p>
		By default the app signs in to VTOP directly and keeps your pages on your phone. It asks before
		your VTOP session is sent to any server, and tells you where it goes.
		<a href="/vitapmate/privacy">Read the privacy policy</a>.
	</p>
</section>

<style>
	.hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: 2rem 0 1.5rem;
	}
	.icon {
		border-radius: 1.75rem;
		margin-bottom: 1.25rem;
	}
	.hero h1 {
		max-width: 16ch;
	}
	.sub {
		max-width: 34rem;
		margin: 1rem 0 1.5rem;
		color: var(--muted);
		font-size: 1.125rem;
	}
	.cta {
		display: inline-block;
		padding: 0.875rem 1.75rem;
		border-radius: 999px;
		background: var(--primary);
		color: var(--on-primary) !important;
		font-weight: 600 !important;
		text-decoration: none;
	}
	.shots {
		display: flex;
		gap: 0.75rem;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding: 0.5rem 0 1rem;
		scrollbar-width: none;
	}
	.shots img {
		flex: 0 0 auto;
		width: min(60vw, 15rem);
		height: auto;
		border-radius: 1.5rem;
		scroll-snap-align: start;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 0.75rem;
	}
	.lead h2 {
		margin-bottom: 0.25rem;
	}
	.lead a {
		color: inherit;
		text-decoration: underline;
	}
</style>
