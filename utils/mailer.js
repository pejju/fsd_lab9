import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT || 587),
  secure: String(process.env.MAIL_SECURE).toLowerCase() === 'true',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

export async function sendRegistrationEmail(to, name) {
  const subject = 'Registration Successful - Movie Ticket Booking System';
  const text = `Hello ${name},\n\nYour registration was successful. Welcome to Movie Ticket Booking System!\n\nThanks,\nTeam`;
  const html = `<div style="font-family: Arial, sans-serif;">
    <h2>Registration Successful</h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>Your registration was successful. Welcome to <em>Movie Ticket Booking System</em>!</p>
    <p>Happy booking! 🍿🎬</p>
    <hr/>
    <p style="font-size: 12px; color: gray;">This is an automated message. Please do not reply.</p>
  </div>`;

  const info = await transporter.sendMail({
    from: { name: 'Movie Booking', address: process.env.MAIL_USER },
    to,
    subject,
    text,
    html
  });
  return info;
}
