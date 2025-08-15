/***** @type {import('next').NextConfig} *****/
const nextConfig = {
	env: {
		NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
		NEXT_PUBLIC_STRIPE_PRICE_ID: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID || 'price_123',
	},
	reactStrictMode: true,
};

module.exports = nextConfig;