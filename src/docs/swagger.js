const swagger = {
	openapi: '3.0.3',
	info: {
		title: 'SaaS Backend API',
		version: '1.0.0',
		description: 'Subscription-based SaaS backend API documentation',
	},
	servers: [
		{ url: '/api' },
	],
	components: {
		schemas: {
			SignupRequest: {
				type: 'object',
				required: ['email', 'password'],
				properties: {
					email: { type: 'string', example: 'user@example.com' },
					password: { type: 'string', example: 'Passw0rd!' },
					name: { type: 'string', example: 'Jane Doe' },
				},
			},
			LoginRequest: {
				type: 'object',
				required: ['email', 'password'],
				properties: {
					email: { type: 'string', example: 'user@example.com' },
					password: { type: 'string', example: 'Passw0rd!' },
				},
			},
			LoginResponse: {
				type: 'object',
				properties: {
					token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
					user: {
						type: 'object',
						properties: {
							id: { type: 'string', example: 'ckvxyz123' },
							email: { type: 'string', example: 'user@example.com' },
							role: { type: 'string', example: 'USER' },
							emailVerified: { type: 'boolean', example: false },
						},
					},
				},
			},
			CreateCheckoutSessionRequest: {
				type: 'object',
				required: ['priceId'],
				properties: {
					priceId: { type: 'string', example: 'price_123' },
					successUrl: { type: 'string', example: 'https://app.example.com/success' },
					cancelUrl: { type: 'string', example: 'https://app.example.com/cancel' },
				},
			},
			CheckoutSessionResponse: {
				type: 'object',
				properties: {
					url: { type: 'string', example: 'https://checkout.stripe.com/c/pay/cs_test_xxx' },
					id: { type: 'string', example: 'cs_test_xxx' },
				},
			},
			SubscriptionResponse: {
				type: 'object',
				properties: {
					subscription: {
						type: 'object',
						example: {
							id: 'sub_123',
							userId: 'ckvxyz123',
							stripeSubscriptionId: 'sub_abc',
							status: 'active',
							priceId: 'price_123',
							currentPeriodStart: '2024-01-01T00:00:00.000Z',
							currentPeriodEnd: '2024-02-01T00:00:00.000Z',
							cancelAtPeriodEnd: false,
						},
					},
				},
			},
		},
		securitySchemes: {
			bearerAuth: {
				type: 'http',
				scheme: 'bearer',
				bearerFormat: 'JWT',
			},
		},
	},
	security: [{ bearerAuth: [] }],
	paths: {
		'/auth/signup': {
			post: {
				summary: 'Create a user account',
				requestBody: {
					required: true,
					content: { 'application/json': { schema: { $ref: '#/components/schemas/SignupRequest' } } },
				},
				responses: {
					201: { description: 'User created', content: { 'application/json': { examples: { success: { value: { message: 'User created. Verification email sent.' } } } } } },
					409: { description: 'Email already in use' },
				},
			},
		},
		'/auth/login': {
			post: {
				summary: 'Login and get JWT',
				requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } } },
				responses: {
					200: {
						description: 'Logged in',
						content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } },
					},
					401: { description: 'Invalid credentials' },
				},
			},
		},
		'/auth/verify-email': {
			get: {
				summary: 'Verify email via token',
				parameters: [
					{ in: 'query', name: 'token', required: true, schema: { type: 'string' } },
					{ in: 'query', name: 'userId', required: true, schema: { type: 'string' } },
				],
				responses: { 200: { description: 'Email verified', content: { 'application/json': { examples: { success: { value: { message: 'Email verified successfully' } } } } } }, 400: { description: 'Invalid or expired' } },
			},
		},
		'/auth/resend-verification': {
			post: {
				summary: 'Resend verification email',
				requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' } }, required: ['email'] } } } },
				responses: { 200: { description: 'Sent', content: { 'application/json': { examples: { success: { value: { message: 'Verification email resent' } } } } } } },
			},
		},
		'/billing/checkout-session': {
			post: {
				summary: 'Create Stripe Checkout session',
				security: [{ bearerAuth: [] }],
				requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateCheckoutSessionRequest' } } } },
				responses: { 200: { description: 'Created', content: { 'application/json': { schema: { $ref: '#/components/schemas/CheckoutSessionResponse' } } } } },
			},
		},
		'/billing/subscription': {
			get: {
				summary: 'Get current user subscription',
				security: [{ bearerAuth: [] }],
				responses: { 200: { description: 'Subscription', content: { 'application/json': { schema: { $ref: '#/components/schemas/SubscriptionResponse' } } } } },
			},
		},
		'/billing/webhook': {
			post: {
				summary: 'Stripe webhook endpoint',
				responses: { 200: { description: 'Received', content: { 'application/json': { examples: { ok: { value: { received: true } } } } } } },
			},
		},
		'/users/me': {
			get: {
				summary: 'Get current user profile',
				security: [{ bearerAuth: [] }],
				responses: { 200: { description: 'OK', content: { 'application/json': { examples: { me: { value: { user: { id: 'ckvxyz123', email: 'user@example.com', role: 'USER' } } } } } } } },
			},
		},
		'/users/admin/users': {
			get: {
				summary: 'List users (admin)',
				security: [{ bearerAuth: [] }],
				parameters: [
					{ in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
					{ in: 'query', name: 'pageSize', schema: { type: 'integer', default: 20 } },
				],
				responses: { 200: { description: 'OK', content: { 'application/json': { examples: { list: { value: { items: [{ id: 'ck1', email: 'a@example.com', role: 'USER' }], total: 1, page: 1, pageSize: 20 } } } } } }, 403: { description: 'Forbidden' } },
			},
		},
	},
};

module.exports = { swagger };