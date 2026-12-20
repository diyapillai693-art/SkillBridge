
const nodemailer = require("nodemailer");

if (!process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is missing in the .env file");
}

const transporter = nodemailer.createTransport({
  host: "smtp.resend.com",
  port: 465,
  secure: true,
  auth: {
    user: "resend",
    pass: process.env.RESEND_API_KEY,
  },
});

module.exports = transporter;
