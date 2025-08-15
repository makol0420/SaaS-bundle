const nodemailer = require('nodemailer');
const config = require('../config/config');

let transporter;

function getTransporter() {
	if (!transporter) {
		transporter = nodemailer.createTransport({
			host: config.smtp.host,
			port: config.smtp.port,
			secure: config.smtp.port === 465,
			auth: {
				user: config.smtp.user,
				pass: config.smtp.pass,
			},
		});
	}
	return transporter;
}

async function sendEmail({ to, subject, html, text }) {
	const t = getTransporter();
	return t.sendMail({
		from: config.smtp.from,
		to,
		subject,
		html,
		text,
	});
}

module.exports = { sendEmail };