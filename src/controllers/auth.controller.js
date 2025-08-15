const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { prisma } = require('../lib/prisma');
const { signJwt } = require('../lib/jwt');
const config = require('../config/config');
const { sendEmail } = require('../lib/mailer');

function createTokenHash(raw) {
	return crypto.createHash('sha256').update(raw).digest('hex');
}

async function signup(req, res) {
	const { email, password, name } = req.body;
	if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
	const existing = await prisma.user.findUnique({ where: { email } });
	if (existing) return res.status(409).json({ message: 'Email already in use' });

	const passwordHash = await bcrypt.hash(password, 10);
	const user = await prisma.user.create({ data: { email, passwordHash, name, emailVerified: false } });

	await sendVerificationEmail(user);
	return res.status(201).json({ message: 'User created. Verification email sent.' });
}

async function login(req, res) {
	const { email, password } = req.body;
	if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
	const user = await prisma.user.findUnique({ where: { email } });
	if (!user) return res.status(401).json({ message: 'Invalid credentials' });
	const ok = await bcrypt.compare(password, user.passwordHash);
	if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
	const token = signJwt({ sub: user.id, email: user.email, role: user.role });
	return res.json({ token, user: { id: user.id, email: user.email, role: user.role, emailVerified: user.emailVerified } });
}

async function sendVerificationEmail(user) {
	const rawToken = crypto.randomBytes(32).toString('hex');
	const tokenHash = createTokenHash(rawToken);
	const expiresAt = new Date(Date.now() + config.tokens.emailVerificationExpiryMs);
	await prisma.emailVerificationToken.create({
		data: {
			userId: user.id,
			tokenHash,
			expiresAt,
		},
	});
	const verifyUrl = `${config.appUrl}/api/auth/verify-email?token=${rawToken}&userId=${user.id}`;
	await sendEmail({
		to: user.email,
		subject: 'Verify your email',
		html: `Click <a href="${verifyUrl}">here</a> to verify your email. Link expires in 24 hours.`,
		text: `Open this URL to verify your email: ${verifyUrl}`,
	});
}

async function verifyEmail(req, res) {
	const { token, userId } = req.query;
	if (!token || !userId) return res.status(400).json({ message: 'Invalid verification link' });
	const tokenHash = createTokenHash(String(token));
	const record = await prisma.emailVerificationToken.findUnique({ where: { tokenHash } });
	if (!record || record.userId !== userId) return res.status(400).json({ message: 'Invalid or expired token' });
	if (record.expiresAt < new Date()) return res.status(400).json({ message: 'Token expired' });
	await prisma.$transaction([
		prisma.user.update({ where: { id: userId }, data: { emailVerified: true, verifiedAt: new Date() } }),
		prisma.emailVerificationToken.delete({ where: { id: record.id } }),
	]);
	return res.json({ message: 'Email verified successfully' });
}

async function resendVerification(req, res) {
	const { email } = req.body;
	if (!email) return res.status(400).json({ message: 'Email is required' });
	const user = await prisma.user.findUnique({ where: { email } });
	if (!user) return res.status(404).json({ message: 'User not found' });
	if (user.emailVerified) return res.status(400).json({ message: 'Email already verified' });
	await prisma.emailVerificationToken.deleteMany({ where: { userId: user.id } });
	await sendVerificationEmail(user);
	return res.json({ message: 'Verification email resent' });
}

module.exports = { signup, login, verifyEmail, resendVerification };