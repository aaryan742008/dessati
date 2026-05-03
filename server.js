const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.post('/send-whatsapp', async (req, res) => {
  const { phone, message } = req.body;

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;

  let formatted = phone.replace(/\s+/g, '');
  if (!formatted.startsWith('+')) formatted = '+91' + formatted.replace(/^0/, '');

  const formData = new URLSearchParams();
  formData.append('From', from);
  formData.append('To', `whatsapp:${formatted}`);
  formData.append('Body', message);

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    }
  );

  const data = await response.json();
  if (!response.ok) return res.status(400).json({ error: data });
  res.json({ success: true, sid: data.sid });
});

app.listen(process.env.PORT || 3000);