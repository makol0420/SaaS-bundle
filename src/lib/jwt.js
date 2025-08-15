const jwt = require('jsonwebtoken');
const config = require('../config/config');

const signJwt = (payload, options = {}) => {
	return jwt.sign(payload, config.jwt.secret, {
		expiresIn: config.jwt.expiresIn,
		...options,
	});
};

const verifyJwt = (token) => {
	return jwt.verify(token, config.jwt.secret);
};

module.exports = { signJwt, verifyJwt };