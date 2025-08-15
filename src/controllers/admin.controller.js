const { prisma } = require('../lib/prisma');

async function listUsers(req, res) {
	const { page = 1, pageSize = 20 } = req.query;
	const skip = (Number(page) - 1) * Number(pageSize);
	const take = Number(pageSize);
	const [items, total] = await Promise.all([
		prisma.user.findMany({
			skip,
			take,
			select: { id: true, email: true, name: true, role: true, emailVerified: true, createdAt: true },
			orderBy: { createdAt: 'desc' },
		}),
		prisma.user.count(),
	]);
	return res.json({ items, total, page: Number(page), pageSize: Number(pageSize) });
}

module.exports = { listUsers };