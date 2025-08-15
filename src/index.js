const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const config = require('./config/config');
const authRoutes = require('./routes/auth.routes');
const billingRoutes = require('./routes/billing.routes');
const userRoutes = require('./routes/user.routes');
const { swagger } = require('./docs/swagger');

const app = express();

app.use(helmet());
app.use(cors({ origin: config.env === 'production' ? [config.frontendUrl] : '*'}));
app.use(morgan('dev'));

// Stripe webhook needs raw body. Capture raw buffer and also parse JSON.
app.use('/api/billing/webhook', express.raw({ type: '*/*' }), (req, _res, next) => {
	req.rawBody = req.body; // Buffer
	next();
});
app.use(express.json({ verify: (req, _res, buf) => { req.rawBody = buf; } }));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/users', userRoutes);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swagger));

app.use((err, _req, res, _next) => {
	console.error(err);
	res.status(500).json({ message: 'Internal Server Error' });
});

app.listen(config.port, () => {
	console.log(`Server running on port ${config.port}`);
});