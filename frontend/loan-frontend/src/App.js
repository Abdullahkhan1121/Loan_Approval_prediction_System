import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [formData, setFormData] = useState({
    no_of_dependents: "",
    education: 1,
    self_employed: 0,
    income_annum: "",
    loan_amount: "",
    loan_term: "",
    cibil_score: "",
    residential_assets_value: "",
    commercial_assets_value: "",
    luxury_assets_value: "",
    bank_asset_value: ""
  });

  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  const [result, setResult] = useState(null);
  const [explanation, setExplanation] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);

  // 🔍 Validation
  const validate = () => {
    let newErrors = {};

    if (formData.no_of_dependents < 0)
      newErrors.no_of_dependents = "Cannot be negative";

    if (formData.income_annum <= 0)
      newErrors.income_annum = "Income must be > 0";

    if (formData.loan_amount <= 0)
      newErrors.loan_amount = "Loan must be > 0";

    if (formData.loan_term <= 0)
      newErrors.loan_term = "Term must be > 0";

    if (formData.cibil_score < 300 || formData.cibil_score > 900)
      newErrors.cibil_score = "300–900 only";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Auto validate on change
  useEffect(() => {
    setIsValid(validate());
  }, [formData]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: Number(e.target.value)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setShowResult(false);

    try {
      const res = await axios.post("http://127.0.0.1:8000/predict", formData);
      setResult(res.data.prediction);
      setExplanation(res.data.explanation);
      setShowResult(true);
    } catch {
      alert("API Error");
    }

    setLoading(false);
  };

  return (
    <div className="app">
      <div className="glass-card">
        <div className="header">
          <h1>Loan AI System</h1>
          <p>Smart Loan Approval using Machine Learning</p>
        </div>

        <form onSubmit={handleSubmit} className="grid">

          <div>
            <input
              placeholder="Dependents"
              name="no_of_dependents"
              onChange={handleChange}
              className={errors.no_of_dependents ? "input-error" : ""}
            />
            {errors.no_of_dependents && <span className="error">{errors.no_of_dependents}</span>}
          </div>

          <select name="education" onChange={handleChange}>
            <option value={1}>Graduate</option>
            <option value={0}>Not Graduate</option>
          </select>

          <select name="self_employed" onChange={handleChange}>
            <option value={0}>Not Self Employed</option>
            <option value={1}>Self Employed</option>
          </select>

          <div>
            <input
              placeholder="Income"
              name="income_annum"
              onChange={handleChange}
              className={errors.income_annum ? "input-error" : ""}
            />
            {errors.income_annum && <span className="error">{errors.income_annum}</span>}
          </div>

          <div>
            <input
              placeholder="Loan Amount"
              name="loan_amount"
              onChange={handleChange}
              className={errors.loan_amount ? "input-error" : ""}
            />
            {errors.loan_amount && <span className="error">{errors.loan_amount}</span>}
          </div>

          <div>
            <input
              placeholder="Loan Term"
              name="loan_term"
              onChange={handleChange}
              className={errors.loan_term ? "input-error" : ""}
            />
            {errors.loan_term && <span className="error">{errors.loan_term}</span>}
          </div>

          <div>
            <input
              placeholder="CIBIL Score"
              name="cibil_score"
              onChange={handleChange}
              className={errors.cibil_score ? "input-error" : ""}
            />
            {errors.cibil_score && <span className="error">{errors.cibil_score}</span>}
          </div>

          <input placeholder="Residential Assets" name="residential_assets_value" onChange={handleChange} />
          <input placeholder="Commercial Assets" name="commercial_assets_value" onChange={handleChange} />
          <input placeholder="Luxury Assets" name="luxury_assets_value" onChange={handleChange} />
          <input placeholder="Bank Balance" name="bank_asset_value" onChange={handleChange} />

          <button className="btn" disabled={!isValid || loading}>
            {loading ? "Predicting..." : "Predict"}
          </button>
        </form>

        {loading && <div className="spinner"></div>}

        {showResult && (
          <div className="result-box animate">
            <h2>
              Result:
              <span className={result === "Approved" ? "badge approved" : "badge rejected"}>
                {result}
              </span>
            </h2>

            <h3>Key Factors</h3>
            <ul>
              {explanation.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;