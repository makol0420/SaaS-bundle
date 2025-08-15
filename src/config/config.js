const dotenv = require('dotenv');

if (process.env.NODE_ENV !== 'production') {
	dotenv.config();
}

const getEnv = (key, fallback, required = false) => {
	const value = process.env[key] ?? fallback;
	if (required && (value === undefined || value === '')) {
		throw new Error(`Missing required env var: ${key}`);
	}
	return value;
};

const parseCsv = (value) => {
	if (!value) return [];
	return value.split(',').map((s) => s.trim()).filter(Boolean);
};

module.exports = {
	env: getEnv('NODE_ENV', 'development'),
	port: parseInt(getEnv('PORT', '3000'), 10),
	appUrl: getEnv('APP_URL', 'http://localhost:3000'),
	frontendUrl: getEnv('FRONTEND_URL', 'http://localhost:3001'),
	jwt: {
		secret: getEnv('JWT_SECRET', 'changeme', true),
		expiresIn: getEnv('JWT_EXPIRES_IN', '1h'),
	},
	db: {
		url: getEnv('DATABASE_URL', undefined, true),
	},
	smtp: {
		host: getEnv('SMTP_HOST', undefined, true),
		port: parseInt(getEnv('SMTP_PORT', '587'), 10),
		user: getEnv('SMTP_USER', undefined, true),
		pass: getEnv('SMTP_PASS', undefined, true),
		from: getEnv('SMTP_FROM', 'Acme SaaS <no-reply@example.com>'),
	},
	stripe: {
		secretKey: getEnv('STRIPE_SECRET_KEY', undefined, true),
		webhookSecret: getEnv('STRIPE_WEBHOOK_SECRET', undefined, true),
		allowedPriceIds: parseCsv(getEnv('STRIPE_ALLOWED_PRICE_IDS', '')),
	},
	admins: parseCsv(getEnv('ADMIN_EMAILS', '')),
	tokens: {
		emailVerificationExpiryMs: 24 * 60 * 60 * 1000,
	},
};