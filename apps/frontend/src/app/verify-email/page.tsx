'use client';

import { useEffect, useState } from 'react';

export default function VerifyEmailPage() {
	const [msg, setMsg] = useState<string>('Verifying...');

	useEffect(() => {
		const url = new URL(window.location.href);
		const token = url.searchParams.get('token');
		const userId = url.searchParams.get('userId');
		if (!token || !userId) {
			setMsg('Invalid verification link');
			return;
		}
		(async () => {
			try {
				const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-email?token=${encodeURIComponent(token)}&userId=${encodeURIComponent(userId)}`);
				const data = await res.json();
				if (res.ok) setMsg('Email verified. You may now log in.');
				else setMsg(data?.message || 'Verification failed');
			} catch (e) {
				setMsg('Verification failed');
			}
		})();
	}, []);

	return (
		<main>
			<h2>Email Verification</h2>
			<p>{msg}</p>
		</main>
	);
}