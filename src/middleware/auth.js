const { verifyJwt } = require('../lib/jwt');
const { prisma } = require('../lib/prisma');

async function authenticate(req, res, next) {
	try {
		const header = req.headers.authorization || '';
		const token = header.startsWith('Bearer ') ? header.slice(7) : null;
		if (!token) return res.status(401).json({ message: 'Missing token' });
		const payload = verifyJwt(token);
		const user = await prisma.user.findUnique({ where: { id: payload.sub } });
		if (!user) return res.status(401).json({ message: 'Invalid token' });
		req.user = { id: user.id, email: user.email, role: user.role };
		next();
	} catch (err) {
		return res.status(401).json({ message: 'Unauthorized' });
	}
}

function requireAdmin(req, res, next) {
	if (!req.user || req.user.role !== 'ADMIN') {
		return res.status(403).json({ message: 'Forbidden' });
	}
	next();
}

module.exports = { authenticate, requireAdmin };