const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Simple email phishing/spam detection logic
function analyzeEmail({ senderEmail, emailSubject, emailMessage }) {
  let reasons = [];

  // Rule 1: Check if sender email looks suspicious
  if (!senderEmail.includes("@") || senderEmail.endsWith(".ru") || senderEmail.endsWith(".xyz")) {
    reasons.push("Suspicious sender email address.");
  }

  // Rule 2: Check subject line
  if (/free|urgent|winner|lottery|claim/i.test(emailSubject)) {
    reasons.push("Email subject contains common phishing keywords.");
  }

  // Rule 3: Check message body
  if (/http:\/\/|https:\/\/|bit\.ly|tinyurl/i.test(emailMessage)) {
    reasons.push("Message body contains suspicious links.");
  }

  if (/password|bank|account|verify/i.test(emailMessage)) {
    reasons.push("Message body asks for sensitive information.");
  }

  // Verdict
  const verdict = reasons.length > 0 ? "🚨 Phishing/Spam Detected" : "✅ Safe Email";

  return { verdict, reasons };
}

app.post("/analyze", (req, res) => {
  const { senderEmail, emailSubject, emailMessage } = req.body;

  if (!senderEmail || !emailSubject || !emailMessage) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const analysis = analyzeEmail({ senderEmail, emailSubject, emailMessage });
  res.json(analysis);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
