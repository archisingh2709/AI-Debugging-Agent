import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";


function App() {

  const [language, setLanguage] = useState("Python");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState("debugger");

  const [copied, setCopied] = useState(false);


  // ===============================
  // LOAD HISTORY ON START
  // ===============================

  useEffect(() => {
    loadHistory();
  }, []);


  // ===============================
  // LOAD HISTORY
  // ===============================

  const loadHistory = async () => {

    try {

      const response = await fetch(
        `${API_URL}/history`
      );

      const data = await response.json();

      if (data.success) {
        setHistory(data.sessions);
      }

    } catch (err) {

      console.error(
        "History error:",
        err
      );

    }

  };


  // ===============================
  // ANALYZE CODE
  // ===============================

  const analyzeCode = async () => {

    if (!code.trim() || !error.trim()) {

      alert(
        "Please enter both code and error."
      );

      return;
    }


    setLoading(true);
    setAnalysis(null);
    setCopied(false);


    try {

      const response = await fetch(
        `${API_URL}/debug`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            language,
            code,
            error,
          }),
        }
      );


      if (!response.ok) {

        throw new Error(
          `Server error: ${response.status}`
        );

      }


      const data =
        await response.json();


      if (data.success) {

        setAnalysis(data.analysis);

        // Refresh history immediately
        await loadHistory();

      } else {

        alert(
          "AI could not analyze the error."
        );

      }


    } catch (err) {

      console.error(err);

      alert(
        "Backend connection failed. Make sure FastAPI is running."
      );

    } finally {

      setLoading(false);

    }

  };


  // ===============================
  // CLEAR
  // ===============================

  const clearEditor = () => {

    setCode("");
    setError("");
    setAnalysis(null);
    setCopied(false);

  };


  // ===============================
  // COPY FIXED CODE
  // ===============================

  const copyFixedCode = async () => {

    if (!analysis?.fixed_code) {
      return;
    }


    try {

      await navigator.clipboard.writeText(
        analysis.fixed_code
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);

    } catch (err) {

      console.error(err);

    }

  };


  // ===============================
  // OPEN HISTORY ITEM
  // ===============================

  const openHistory = (item) => {

    setLanguage(item.language);
    setCode(item.code);
    setError(item.error);

    setAnalysis(item.analysis);

    setActivePage("debugger");

  };


  return (

    <div className="app">


      {/* ================= NAVBAR ================= */}

      <nav className="navbar">

        <div className="brand">

          <div className="logo">
            🐞
          </div>

          <div>

            <h1>
              DebugAI
            </h1>

            <span>
              AI-Powered Debugging Agent
            </span>

          </div>

        </div>


        <div className="nav-links">

          <button
            className={
              activePage === "debugger"
                ? "active"
                : ""
            }

            onClick={() =>
              setActivePage("debugger")
            }
          >
            Debugger
          </button>


          <button
            className={
              activePage === "history"
                ? "active"
                : ""
            }

            onClick={() =>
              setActivePage("history")
            }
          >
            History
          </button>

        </div>


        <div className="status">

          <span className="status-dot"></span>

          AI ONLINE

        </div>

      </nav>



      {/* ================= DEBUGGER ================= */}

      {activePage === "debugger" && (

        <>

          <section className="hero">

            <div className="badge">
              ⚡ Intelligent Code Analysis
            </div>

            <h2>
              Find Bugs.
              <span> Fix Faster.</span>
            </h2>

            <p>
              DebugAI analyzes your code,
              identifies the root cause,
              and generates an intelligent
              debugging solution.
            </p>

          </section>


          <main className="container">


            {/* INPUT CARD */}

            <section className="card">

              <div className="card-header">

                <div>

                  <p className="small-label">
                    DEBUGGING WORKSPACE
                  </p>

                  <h3>
                    🔍 Analyze Your Code
                  </h3>

                  <p>
                    Paste your source code
                    and error details.
                  </p>

                </div>


                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value)
                  }
                >

                  <option>
                    Python
                  </option>

                  <option>
                    JavaScript
                  </option>

                  <option>
                    Java
                  </option>

                  <option>
                    C++
                  </option>

                </select>

              </div>


              <label>
                YOUR CODE
              </label>


              <textarea
                className="code-input"

                value={code}

                onChange={(e) =>
                  setCode(e.target.value)
                }

                placeholder={`def divide(a, b):
    return a / b

print(divide(10, 0))`}
              />


              <label>
                ERROR / STACK TRACE
              </label>


              <textarea
                className="error-input"

                value={error}

                onChange={(e) =>
                  setError(e.target.value)
                }

                placeholder="ZeroDivisionError: division by zero"
              />


              <div className="button-row">

                <button
                  className="clear-btn"
                  onClick={clearEditor}
                >
                  Clear
                </button>


                <button
                  className="analyze-btn"

                  onClick={analyzeCode}

                  disabled={loading}
                >

                  {loading
                    ? "⏳ AI is analyzing..."
                    : "🚀 Analyze Error"}

                </button>

              </div>

            </section>



            {/* ================= RESULT ================= */}

            {analysis && (

              <section className="result-card">

                <div className="result-header">

                  <div>

                    <div className="badge">
                      ✨ AI ANALYSIS
                    </div>

                    <h3>
                      Debugging Report
                    </h3>

                  </div>


                  <div className="success-badge">
                    ✓ Analysis Complete
                  </div>

                </div>



                {/* TOP CARDS */}

                <div className="analysis-grid">


                  <div className="info-card">

                    <span>
                      🐞 Error Type
                    </span>

                    <strong>
                      {analysis.error_type ||
                        "Unknown"}
                    </strong>

                  </div>


                  <div className="info-card">

                    <span>
                      🚨 Severity
                    </span>

                    <strong>
                      {analysis.severity ||
                        "Unknown"}
                    </strong>

                  </div>


                  <div className="info-card">

                    <span>
                      📍 Problem Location
                    </span>

                    <strong>
                      {analysis.problem_location ||
                        "Not specified"}
                    </strong>

                  </div>

                </div>



                {/* ROOT CAUSE */}

                <div className="report-section">

                  <h4>
                    🎯 Root Cause
                  </h4>

                  <p>
                    {analysis.root_cause ||
                      "No root cause provided."}
                  </p>

                </div>



                {/* EXPLANATION */}

                <div className="report-section">

                  <h4>
                    📖 Explanation
                  </h4>

                  <p>
                    {analysis.explanation ||
                      "No explanation provided."}
                  </p>

                </div>



                {/* FIX */}

                <div className="report-section">

                  <h4>
                    🔧 Recommended Fix
                  </h4>

                  <p>
                    {analysis.recommended_fix ||
                      "No recommended fix provided."}
                  </p>

                </div>



                {/* FIXED CODE */}

                {analysis.fixed_code && (

                  <div className="code-result">

                    <div className="code-result-header">

                      <h4>
                        💻 Fixed Code
                      </h4>


                      <button
                        className="copy-btn"

                        onClick={
                          copyFixedCode
                        }
                      >

                        {copied
                          ? "✓ Copied"
                          : "📋 Copy Code"}

                      </button>

                    </div>


                    <pre>
                      <code>
                        {analysis.fixed_code}
                      </code>
                    </pre>

                  </div>

                )}



                {/* PREVENTION */}

                {analysis.prevention_tips?.length >
                  0 && (

                  <div className="report-section prevention">

                    <h4>
                      💡 Prevention Tips
                    </h4>


                    <ul>

                      {analysis.prevention_tips.map(
                        (tip, index) => (

                          <li key={index}>
                            {tip}
                          </li>

                        )
                      )}

                    </ul>

                  </div>

                )}

              </section>

            )}



            {/* ================= STATS ================= */}

            <section className="stats-grid">

              <div className="stat-card">

                <div className="stat-icon">
                  🐞
                </div>

                <div>

                  <span>
                    Total Analyses
                  </span>

                  <strong>
                    {history.length}
                  </strong>

                </div>

              </div>


              <div className="stat-card">

                <div className="stat-icon">
                  ⚡
                </div>

                <div>

                  <span>
                    AI Engine
                  </span>

                  <strong>
                    Gemini
                  </strong>

                </div>

              </div>


              <div className="stat-card">

                <div className="stat-icon">
                  💻
                </div>

                <div>

                  <span>
                    Languages
                  </span>

                  <strong>
                    4+
                  </strong>

                </div>

              </div>

            </section>

          </main>

        </>

      )}



      {/* ================= HISTORY ================= */}

      {activePage === "history" && (

        <main className="history-container">

          <div className="history-heading">

            <div>

              <div className="badge">
                📚 DEBUGGING HISTORY
              </div>

              <h2>
                Your Debugging
                <span> Sessions</span>
              </h2>

              <p>
                Previously analyzed errors
                are stored in SQLite.
              </p>

            </div>


            <div className="history-count">

              <strong>
                {history.length}
              </strong>

              <span>
                Sessions
              </span>

            </div>

          </div>



          {history.length === 0 ? (

            <div className="empty-state">

              <div className="empty-icon">
                🔍
              </div>

              <h3>
                No debugging sessions yet
              </h3>

              <p>
                Analyze your first piece
                of code to create history.
              </p>


              <button
                className="analyze-btn small-btn"

                onClick={() =>
                  setActivePage("debugger")
                }
              >
                Start Debugging
              </button>

            </div>

          ) : (

            <div className="history-list">

              {history.map((item) => (

                <div
                  className="history-card"
                  key={item.id}
                >

                  <div className="history-icon">

                    {item.language === "Python"
                      ? "🐍"
                      : item.language ===
                        "JavaScript"
                      ? "🟨"
                      : item.language ===
                        "Java"
                      ? "☕"
                      : "💻"}

                  </div>


                  <div className="history-info">

                    <div className="history-top">

                      <strong>
                        {item.language}
                      </strong>

                      <span>
                        #{item.id}
                      </span>

                    </div>


                    <p>
                      {item.error}
                    </p>


                    <small>
                      {new Date(
                        item.created_at
                      ).toLocaleString()}
                    </small>

                  </div>


                  <button
                    className="view-btn"

                    onClick={() =>
                      openHistory(item)
                    }
                  >
                    View
                  </button>

                </div>

              ))}

            </div>

          )}

        </main>

      )}



      {/* ================= FOOTER ================= */}

      <footer>

        <p>
          DebugAI • AI-Powered Software
          Development Assistant
        </p>

        <span>
          React • FastAPI • Gemini • SQLite
        </span>

      </footer>

    </div>

  );

}


export default App;