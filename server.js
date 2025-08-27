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
  let score = 0;

  // Rule 1: Suspicious sender email
  if (!senderEmail.includes("@") || senderEmail.endsWith(".ru") || senderEmail.endsWith(".xyz")) {
    reasons.push("Suspicious sender email address.");
    score += 0.3;
  }

  // Rule 2: Subject line phishing keywords
  if (/free|urgent|winner|lottery|claim/i.test(emailSubject)) {
    reasons.push("Email subject contains common phishing keywords.");
    score += 0.3;
  }

  // Rule 3: Suspicious links in content
  if (/http:\/\/|https:\/\/|bit\.ly|tinyurl/i.test(emailMessage)) {
    reasons.push("Message body contains suspicious links.");
    score += 0.2;
  }

  // Rule 4: Sensitive info keywords
  if (/password|bank|account|verify/i.test(emailMessage)) {
    reasons.push("Message body asks for sensitive information.");
    score += 0.2;
  }

  // Clamp score between 0 and 1
  score = Math.min(1, score);

  // Determine risk level
  let risk_level = 'low';
  if (score >= 0.8) risk_level = 'critical';
  else if (score >= 0.6) risk_level = 'high';
  else if (score >= 0.3) risk_level = 'medium';

  // Confidence is how sure the system is about the verdict (safe or phishing)
  // If score is low (safe), confidence is high; if score is high (phishing), confidence equals score
  const confidence_score = score > 0.5 ? score : 1 - score;

  const verdict = reasons.length > 0 ? "🚨 Phishing/Spam Detected" : "✅ Safe Email";

  return {
    verdict,
    confidence_score,
    risk_level,
    reasons
  };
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
