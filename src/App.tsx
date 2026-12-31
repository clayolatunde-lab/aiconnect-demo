import { useMemo, useState } from "react";
import { AiConnect } from "@tensorpass/aiconnect";
import { AiConnectProvider, useAiChat } from "@tensorpass/aiconnect-react";
import "@tensorpass/aiconnect-react/styles.css";
import "./App.css";

const SITE_KEY =
  import.meta.env.VITE_TENSORPASS_SITE_KEY || "https://plan.tensorpass.app/signin?response_type=code&client_id=aiconnect-cli&code_challenge_method=S256&scope=sites&redirect_uri=http%3A%2F%2F127.0.0.1%3A49210%2Fcallback&code_challenge=NMfKaXC5Php5OyG7TUbULmzYNbuCQevI4hH4IV9Rmag&state=Ya764msHg5Y1mxx3DLqLoA";

const SAMPLE_PROMPTS = [
  "What services and hosting packages do you offer?",
  "How do I request a custom domain and business email setup?",
  "Summarize how AI Connect works without server-side API keys.",
];

function EnquiryAssistant() {
  const { turns, send, stop, reset, dropFailedTurn, restored } = useAiChat({
    system:
      "You are a concise, helpful technical and product enquiry assistant. Answer visitor questions clearly using structured bullet points where helpful.",
  });

  const [input, setInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      await send(trimmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput("");
    await handleSend(trimmed);
  };

  return (
    <main className="page-shell">
      <div className="assistant-card">
        <header className="assistant-header">
          <div>
            <h1>AI Connect Live Demo</h1>
            <p className="subtitle">
              Local build on <code>localhost:5173</code>
              {restored ? " · Restored session" : ""}
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {stop && (
              <button type="button" className="chip" onClick={() => stop()}>
                Stop
              </button>
            )}
            {dropFailedTurn && (
              <button type="button" className="chip" onClick={() => dropFailedTurn()}>
                Drop Failed
              </button>
            )}
            <button type="button" className="chip" onClick={() => reset()}>
              Reset
            </button>
          </div>
        </header>

        <div className="prompt-chips">
          {SAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="chip"
              disabled={submitting}
              onClick={() => void handleSend(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>

        <section className="chat-window">
          {turns.length === 0 ? (
            <p className="empty-state">
              Click a sample prompt or type a question below.
            </p>
          ) : (
            turns.map((turn, idx) => (
              <div key={idx} className="message assistant">
                <div className="message user" style={{ marginBottom: "0.5rem" }}>
                  <span className="role-label">You</span>
                  <p>{turn.question}</p>
                </div>
                <span className="role-label">Assistant</span>
                <p>
                  {turn.answer ||
                    (turn.failed
                      ? "Turn failed."
                      : turn.stopped
                        ? "Stopped."
                        : turn.blocked
                          ? `Blocked (${turn.blocked}).`
                          : "Thinking…")}
                </p>
              </div>
            ))
          )}
        </section>

        {error && <div className="error-banner">{error}</div>}

        <form className="input-row" onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            disabled={submitting}
          />
          <button type="submit" disabled={submitting || !input.trim()}>
            Send
          </button>
        </form>
      </div>
    </main>
  );
}

export default function App() {
  const client = useMemo(() => new AiConnect({ siteKey: SITE_KEY }), []);

  return (
    <AiConnectProvider client={client}>
      <EnquiryAssistant />
    </AiConnectProvider>
  );
}