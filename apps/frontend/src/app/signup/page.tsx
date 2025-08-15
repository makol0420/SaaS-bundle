'use client';

import { useState } from 'react';

export default function SignupPage() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [name, setName] = useState('');
	const [msg, setMsg] = useState<string | null>(null);

	const submit = async (e: React.FormEvent) => {
		e.preventDefault();
		setMsg(null);
		const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email, password, name }),
		});
		const data = await res.json();
		if (res.ok) setMsg('Sign up successful. Check your email to verify.');
		else setMsg(data?.message || 'Failed to sign up');
	};

	return (
		<main>
			<h2>Signup</h2>
			<form onSubmit={submit} style={{ display: 'grid', gap: 12, maxWidth: 360 }}>
				<input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
				<input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
				<input placeholder="Name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
				<button type="submit">Sign up</button>
			</form>
			{msg && <p>{msg}</p>}
		</main>
	);
}