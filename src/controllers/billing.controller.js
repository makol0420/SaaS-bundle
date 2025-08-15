const { prisma } = require('../lib/prisma');
const config = require('../config/config');
const { stripe } = require('../lib/stripe');

async function createCheckoutSession(req, res) {
	const { priceId, successUrl, cancelUrl } = req.body;
	if (!priceId) return res.status(400).json({ message: 'priceId is required' });
	if (config.stripe.allowedPriceIds.length && !config.stripe.allowedPriceIds.includes(priceId)) {
		return res.status(400).json({ message: 'Invalid priceId' });
	}
	const userId = req.user.id;
	const user = await prisma.user.findUnique({ where: { id: userId } });

	let customerId = user.stripeCustomerId;
	if (!customerId) {
		const customer = await stripe.customers.create({ email: user.email, metadata: { userId } });
		customerId = customer.id;
		await prisma.user.update({ where: { id: userId }, data: { stripeCustomerId: customerId } });
	}

	const session = await stripe.checkout.sessions.create({
		mode: 'subscription',
		customer: customerId,
		line_items: [{ price: priceId, quantity: 1 }],
		success_url: successUrl || `${config.appUrl}/billing/success`,
		cancel_url: cancelUrl || `${config.appUrl}/billing/cancel`,
		allow_promotion_codes: true,
	});

	return res.json({ url: session.url, id: session.id });
}

function toDate(ts) {
	return new Date((ts ?? 0) * 1000);
}

async function handleStripeWebhook(req, res) {
	const sig = req.headers['stripe-signature'];
	let event;
	try {
		event = stripe.webhooks.constructEvent(req.rawBody, sig, config.stripe.webhookSecret);
	} catch (err) {
		return res.status(400).send(`Webhook Error: ${err.message}`);
	}

	switch (event.type) {
		case 'customer.subscription.created':
		case 'customer.subscription.updated': {
			const sub = event.data.object;
			const priceId = sub.items.data[0]?.price?.id;
			const customerId = sub.customer;
			const user = await prisma.user.findFirst({ where: { stripeCustomerId: String(customerId) } });
			if (!user) break;
			await prisma.subscription.upsert({
				where: { stripeSubscriptionId: String(sub.id) },
				create: {
					stripeSubscriptionId: String(sub.id),
					userId: user.id,
					status: sub.status,
					priceId: String(priceId),
					currentPeriodStart: toDate(sub.current_period_start),
					currentPeriodEnd: toDate(sub.current_period_end),
					cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
				},
				update: {
					status: sub.status,
					priceId: String(priceId),
					currentPeriodStart: toDate(sub.current_period_start),
					currentPeriodEnd: toDate(sub.current_period_end),
					cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
				},
			});
			break;
		}
		case 'customer.subscription.deleted': {
			const sub = event.data.object;
			await prisma.subscription.deleteMany({ where: { stripeSubscriptionId: String(sub.id) } });
			break;
		}
		default:
			break;
	}
	return res.json({ received: true });
}

async function getMySubscription(req, res) {
	const subscription = await prisma.subscription.findFirst({ where: { userId: req.user.id } });
	return res.json({ subscription });
}

module.exports = { createCheckoutSession, handleStripeWebhook, getMySubscription };