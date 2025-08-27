import React, { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [emailData, setEmailData] = useState({
    senderEmail: "",
    emailSubject: "",
    emailMessage: "",
  });
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEmailData({ ...emailData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAnalysis(null);

    try {
      const res = await axios.post("http://localhost:5000/analyze", emailData);
      setAnalysis(res.data);
    } catch (err) {
      console.error(err);
      setAnalysis({ verdict: "Error analyzing email. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <h1>Email Phishing Detection</h1>

      <form onSubmit={handleSubmit} className="form-container">
        <label>
          Sender's Email:
          <input
            type="email"
            name="senderEmail"
            value={emailData.senderEmail}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Email Subject:
          <input
            type="text"
            name="emailSubject"
            value={emailData.emailSubject}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Email Message:
          <textarea
            name="emailMessage"
            value={emailData.emailMessage}
            onChange={handleChange}
            required
          ></textarea>
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </form>

      {/* Loading Spinner */}
      {loading && <div className="spinner"></div>}

      {/* Analysis Results */}
      {analysis && (
        <div
          className={`analysis-result ${
            analysis.verdict?.toLowerCase().includes("phishing")
              ? "danger"
              : "safe"
          }`}
        >
          <hr/>
          <h2>Verdict: {analysis.verdict}</h2>
          {analysis && (
            <div className="analysis-container">
              <div
                className={`verdict-banner ${
                  analysis.verdict?.toLowerCase().includes("phishing")
                    ? "danger"
                    : "safe"
                }`}
              >
                <h3>{analysis.verdict}</h3>
              </div>

              <div className="stats-grid">
                <div className="stat-box">
                  <div className="stat-value">20%</div>
                  <div className="stat-label">Confidence</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">
                    {analysis.verdict?.toLowerCase().includes("phishing")
                      ? "HIGH"
                      : "LOW"}
                  </div>
                  <div className="stat-label">Risk Level</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">
                    {analysis.reasons?.length || 0}
                  </div>
                  <div className="stat-label">Issues Found</div>
                </div>
              </div>

              <div className="analysis-details">
                <h4>Security Analysis Details</h4>
                <div className="reason-cards">
                  {analysis.reasons?.length > 0 ? (
                    analysis.reasons.map((reason, idx) => (
                      <div className="reason-card" key={idx}>
                        <span className="reason-dot" /> {reason}
                      </div>
                    ))
                  ) : (
                    <div className="reason-card safe-reason">
                      <span className="reason-dot safe-dot" /> Email appears to
                      be legitimate
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
