import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, phone, message, website } = req.body;

  // Honeypot – reject if filled
  if (website) {
    return res.status(200).json({ success: true });
  }

  // Basic sanity checks
  if (!name || !email || !message || name.length > 100 || message.length > 2000) {
    return res.status(400).json({ error: 'Invalid submission' });
  }

  try {
    await resend.emails.send({
      from: 'St. James Veterans Memorial <contact@sjveteransmemorial.org>',
      to: ['tmcandrews3@gmail.com', 'gforce2730@gmail.com'],
      subject: 'New Contact Form Message – St. James Veterans Memorial',
      html: `
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}