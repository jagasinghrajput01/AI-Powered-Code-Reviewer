import { useState } from "react";
import "prismjs/themes/prism-tomorrow.css";
import Editor from "react-simple-code-editor";
import prism from "prismjs";

// Language support
import "prismjs/components/prism-java";
import "prismjs/components/prism-python";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-csharp";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";

import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import axios from "axios";
import "./App.css";

function App() {
  const [code, setCode] = useState(`function sum() {
  return 1 + 1;
}`);

  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function optimizeCode() {
    if (loading) return;

    if (!code.trim()) {
      setReview("# ⚠️ Please enter some code first.");
      return;
    }

    setLoading(true);
    setCopied(false);

    try {
      const res = await axios.post(
        "http://localhost:3000/ai/get-review",
        { code }
      );

      setReview(res.data);
    } catch (err) {
      console.error("Error:", err);

      setReview(`
# ❌ Unable to Optimize Code

Something went wrong while communicating with the backend.

Make sure the backend server is running.
`);
    } finally {
      setLoading(false);
    }
  }

  function clearCode() {
    setCode("");
    setReview("");
    setCopied(false);
  }

  async function copyResult() {
    if (!review) return;

    try {
      await navigator.clipboard.writeText(review);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  }

  function highlightCode(inputCode) {
    return prism.highlight(
      inputCode,
      prism.languages.javascript,
      "javascript"
    );
  }

  return (
    <main>

      {/* LEFT PANEL */}
      <div className="left">

        {/* EDITOR */}
        <div className="code">
          <Editor
            value={code}
            onValueChange={setCode}
            highlight={highlightCode}
            padding={16}
            style={{
              fontFamily: '"Fira Code", monospace',
              fontSize: 15,
              lineHeight: "1.6",
              backgroundColor: "#020617",
              color: "#e5e7eb",
              minHeight: "100%",
              width: "100%"
            }}
          />
        </div>

        {/* BUTTONS */}
        <div className="action-buttons">
          <button
            className="clear-button"
            onClick={clearCode}
            disabled={loading}
          >
            Clear
          </button>

          <button
            className="review"
            onClick={optimizeCode}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loader"></span>
                Optimizing...
              </>
            ) : (
              <>🚀 Optimize Code</>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="right">

        {review && !loading && (
          <div className="result-actions">
            <button
              className="copy-button"
              onClick={copyResult}
            >
              {copied ? "✓ Copied" : "Copy Result"}
            </button>
          </div>
        )}

        {!review && !loading && (
          <div className="empty-result">
            <h2>🚀 AI Code Optimizer</h2>

            <p>
              Paste your code and click
              <strong> Optimize Code</strong>.
            </p>

            <p>
              The AI will analyze performance, readability, and improvements.
            </p>
          </div>
        )}

        {loading && (
          <div className="loading-result">
            <div className="large-loader"></div>
            <h2>Analyzing your code...</h2>
            <p>Finding optimizations...</p>
          </div>
        )}

        {!loading && review && (
          <Markdown
            rehypePlugins={[rehypeHighlight]}
            components={{
              h1: ({ children }) => (
                <h1 className="md-h1">{children}</h1>
              ),
              h2: ({ children }) => (
                <h2 className="md-h2">{children}</h2>
              ),
              p: ({ children }) => (
                <p className="md-p">{children}</p>
              ),
              li: ({ children }) => (
                <li className="md-li">{children}</li>
              ),
              code: ({ inline, children, ...props }) =>
                inline ? (
                  <code className="inline-code" {...props}>
                    {children}
                  </code>
                ) : (
                  <code {...props}>{children}</code>
                )
            }}
          >
            {review}
          </Markdown>
        )}
      </div>
    </main>
  );
}

export default App;