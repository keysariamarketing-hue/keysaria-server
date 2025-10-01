require('dotenv').config();
const nodemailer = require('nodemailer');

const sendMail = async (options) => {
  // 1.) create a transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  //
  // 2.) Define the email option
  const mailOptions = {
    from: 'Keysaria <info@keysaria.com>',
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html,
  };
  await transporter.sendMail(mailOptions);
};

module.exports = sendMail;
