async function getMe(req, res) {
	return res.json({ user: req.user });
}

module.exports = { getMe };