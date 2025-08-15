'use client';

import { useEffect, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL;

export default function DashboardPage() {
	const [profile, setProfile] = useState<any>(null);
	const [subscription, setSubscription] = useState<any>(null);
	const [err, setErr] = useState<string>('');

	useEffect(() => {
		const jwt = localStorage.getItem('jwt');
		if (!jwt) {
			setErr('Not logged in');
			return;
		}
		(async () => {
			try {
				const meRes = await fetch(`${API}/users/me`, { headers: { Authorization: `Bearer ${jwt}` } });
				const me = await meRes.json();
				setProfile(me.user);
				const subRes = await fetch(`${API}/billing/subscription`, { headers: { Authorization: `Bearer ${jwt}` } });
				const sub = await subRes.json();
				setSubscription(sub.subscription);
			} catch (e) {
				setErr('Failed to load');
			}
		})();
	}, []);

	const startCheckout = async () => {
		const jwt = localStorage.getItem('jwt');
		if (!jwt) return;
		const res = await fetch(`${API}/billing/checkout-session`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
			body: JSON.stringify({ priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID, successUrl: window.location.origin + '/dashboard', cancelUrl: window.location.origin + '/dashboard' }),
		});
		const data = await res.json();
		if (res.ok && data.url) window.location.href = data.url;
	};

	return (
		<main>
			<h2>Dashboard</h2>
			{err && <p style={{ color: 'red' }}>{err}</p>}
			{profile && (
				<div>
					<p>Email: {profile.email}</p>
					<p>Verified: {String(profile.emailVerified)}</p>
				</div>
			)}
			<div style={{ marginTop: 16 }}>
				<p>Subscription: {subscription ? `${subscription.status} (${subscription.priceId})` : 'None'}</p>
				<button onClick={startCheckout}>Subscribe / Manage</button>
			</div>
		</main>
	);
}