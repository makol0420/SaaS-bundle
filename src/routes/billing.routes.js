const express = require('express');
const { authenticate } = require('../middleware/auth');
const { createCheckoutSession, handleStripeWebhook, getMySubscription } = require('../controllers/billing.controller');

const router = express.Router();

router.post('/checkout-session', authenticate, createCheckoutSession);
router.get('/subscription', authenticate, getMySubscription);
// Webhook must receive the raw body; index.js stores rawBuffer on req
router.post('/webhook', handleStripeWebhook);

module.exports = router;