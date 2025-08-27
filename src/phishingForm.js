import React, { useState } from "react";

export default function PhishingForm() {
  const [form, setForm] = useState({
    senderEmail: "",
    emailSubject: "",
    emailMessage: ""
  });

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Handle form input changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Submit the form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          senderEmail: form.senderEmail,
          emailSubject: form.emailSubject,
          emailMessage: form.emailMessage,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to analyze email");
      }

      const data = await res.json();
      setAnalysis(data);
    } catch (err) {
      setError(err.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Phishing Email Analyzer</h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>
          Sender Email:
          <input
            type="email"
            name="senderEmail"
            value={form.senderEmail}
            onChange={handleChange}
            required
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Subject:
          <input
            type="text"
            name="emailSubject"
            value={form.emailSubject}
            onChange={handleChange}
            required
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Message:
          <textarea
            name="emailMessage"
            value={form.emailMessage}
            onChange={handleChange}
            required
            rows={6}
            style={{ ...styles.input, resize: "vertical" }}
          />
        </label>

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? "Analyzing..." : "Analyze Email"}
        </button>
      </form>

      {error && <p style={styles.error}>{error}</p>}

{analysis && (
  <>
    {/* Message above the cards */}
    <div style={{ marginTop: 30 }}>
      {analysis.confidence_score > 0.5 ? (
        <p style={{ color: "#4caf50", fontWeight: "600", fontSize: "1rem", textAlign: "center" }}>
          ✅ Email appears legitimate - Low phishing risk
        </p>
      ) : (
        <p style={{ color: "#f44336", fontWeight: "600", fontSize: "1rem", textAlign: "center" }}>
          🚨 Email appears illegitimate - High phishing risk
        </p>
      )}
    </div>

    {/* Grid of cards */}
    <div style={styles.cardsContainer}>
      {/* Verdict card */}
      <div style={{ ...styles.card, borderLeft: '6px solid #4caf50' }}>
        <h3 style={styles.cardTitle}>Verdict</h3>
        <p style={{
          fontWeight: '700',
          fontSize: '1.1rem',
          color: analysis.verdict.includes('Safe') ? '#4caf50' : '#f44336'
        }}>
          {analysis.verdict}
        </p>
      </div>

      {/* Confidence card */}
      <div style={{ ...styles.card, borderLeft: '6px solid #2196f3' }}>
        <h3 style={styles.cardTitle}>Confidence</h3>
        <p>{(analysis.confidence_score * 100).toFixed(1)}%</p>
      </div>

      {/* Risk Level card */}
      <div style={{ ...styles.card, borderLeft: '6px solid #ff9800' }}>
        <h3 style={styles.cardTitle}>Risk Level</h3>
        <p style={{ textTransform: "capitalize" }}>{analysis.risk_level}</p>
      </div>

      {/* Reasons card */}
      <div style={{ ...styles.card, borderLeft: '6px solid #f44336' }}>
        <h3 style={styles.cardTitle}>Reasons</h3>
        <ul>
          {analysis.reasons.map((reason, idx) => (
            <li key={idx}>{reason}</li>
          ))}
        </ul>
      </div>
    </div>
  </>
)}


    </div>
  );
}

const styles = {
  container: {
    maxWidth: 600,
    margin: "40px auto",
    padding: 20,
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: "#f5f7fa",
    borderRadius: 8,
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
  },
  title: {
    textAlign: "center",
    color: "#333",
    marginBottom: 20
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 15
  },
  label: {
    fontWeight: "600",
    color: "#555",
    display: "flex",
    flexDirection: "column",
    fontSize: 14
  },
  input: {
    marginTop: 6,
    padding: "10px 12px",
    fontSize: 14,
    borderRadius: 4,
    border: "1px solid #ccc",
    outline: "none",
    transition: "border-color 0.3s",
    fontFamily: "inherit"
  },
  button: {
    padding: "12px 16px",
    backgroundColor: "#0070f3",
    color: "#fff",
    fontSize: 16,
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontWeight: "600",
    transition: "background-color 0.3s",
  },
  error: {
    marginTop: 15,
    color: "#d93025",
    fontWeight: "600"
  },
  result: {
    marginTop: 30,
    padding: 20,
    backgroundColor: "#e9f0ff",
    borderRadius: 6,
    color: "#222"
  },
  cardsContainer: {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '20px',
  marginTop: '30px'
},
card: {
  backgroundColor: '#fff',
  padding: '12px 16px', // 12px top/bottom, 16px left/right
  borderRadius: '8px',
  boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
},

cardTitle: {
  marginBottom: '10px',
  fontSize: '1.2rem',
  fontWeight: '700',
  color: '#333',
},
verdictText: {
  fontWeight: '700',
  fontSize: '1.1rem',
  color: analysis => analysis.verdict.includes('Safe') ? '#4caf50' : '#f44336',
},

};
