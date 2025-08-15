export const metadata = {
	title: 'Acme SaaS',
	description: 'Subscription SaaS demo',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body style={{ fontFamily: 'Inter, system-ui, Arial, sans-serif', margin: 0 }}>
				<div style={{ maxWidth: 960, margin: '0 auto', padding: 24 }}>
					<h1>Acme SaaS</h1>
					<nav style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
						<a href="/">Home</a>
						<a href="/signup">Signup</a>
						<a href="/login">Login</a>
						<a href="/dashboard">Dashboard</a>
					</nav>
					{children}
				</div>
			</body>
		</html>
	);
}