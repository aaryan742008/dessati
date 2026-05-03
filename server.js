const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// 🔹 ROOT ROUTE (fix "Cannot GET /")
app.get("/", (req, res) => {
  res.send("DESSATI backend is running 🚀");
});

// 🔹 HEALTH CHECK (optional but useful)
app.get("/health", (req, res) => {
  res.send("OK");
});

// 🔹 WHATSAPP SEND API
app.post('/send-whatsapp', async (req, res) => {
  try {
    const { phone, message } = req.body;

    if (!phone || !message) {
      return res.status(400).json({ error: "Phone and message required" });
    }

    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_WHATSAPP_FROM;

    // Format phone number
    let formatted = phone.replace(/\s+/g, '');
    if (!formatted.startsWith('+')) {
      formatted = '+91' + formatted.replace(/^0/, '');
    }

    const formData = new URLSearchParams();
    formData.append('From', from);
    formData.append('To', `whatsapp:${formatted}`);
    formData.append('Body', message);

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization:
            'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Twilio error:", data);
      return res.status(400).json({ error: data });
    }

    console.log("WhatsApp sent:", data.sid);
    res.json({ success: true, sid: data.sid });

  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 🔹 START SERVER
app.listen(process.env.PORT || 3000, () => {
  console.log("Server running...");
});