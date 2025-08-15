'use client';

import { useState } from 'react';

export default function LoginPage() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [msg, setMsg] = useState<string | null>(null);

	const submit = async (e: React.FormEvent) => {
		e.preventDefault();
		setMsg(null);
		const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email, password }),
		});
		const data = await res.json();
		if (res.ok) {
			localStorage.setItem('jwt', data.token);
			setMsg('Logged in. Go to dashboard.');
		} else {
			setMsg(data?.message || 'Login failed');
		}
	};

	return (
		<main>
			<h2>Login</h2>
			<form onSubmit={submit} style={{ display: 'grid', gap: 12, maxWidth: 360 }}>
				<input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
				<input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
				<button type="submit">Login</button>
			</form>
			{msg && <p>{msg} <a href="/dashboard">Dashboard</a></p>}
		</main>
	);
}