import { useEffect, useRef, useState } from "react";

const API = "http://localhost:4000";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const inputRef = useRef(null);

  const load = async () => {
    try {
      const res = await fetch(`${API}/notes`);
      setNotes(await res.json());
      setLoading(false);
    } catch (err) {
      console.error("Could not load notes", err);
    }
  };

  useEffect(() => {
    load();
    inputRef.current.focus();

    const es = new EventSource(`${API}/events`);
    es.onopen = () => {
      setLive(true);
      load();
    };
    es.onerror = () => setLive(false);
    es.onmessage = (e) => {
      if (e.data === "update") load();
    };
    return () => es.close();
  }, []);

  const add = async () => {
    if (!text.trim()) return;
    await fetch(`${API}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    setText("");
    inputRef.current.focus();
  };

  const remove = async (id) => {
    await fetch(`${API}/notes/${id}`, { method: "DELETE" });
  };

  return (
    <div className="container">
      <div className="header">
        <h2>Notes ({notes.length})</h2>
        <div className="status">
          <span className={live ? "dot live" : "dot"} />
          {live ? "Live" : "Offline"}
        </div>
      </div>

      <div className="input-row">
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Write a note..."
        />
        <button onClick={add} disabled={!text.trim()}>
          Add
        </button>
      </div>

      {loading && <div className="empty">Loading...</div>}

      {!loading && notes.length === 0 && (
        <div className="empty">No notes yet. Add your first one above.</div>
      )}

      {notes.map((n) => (
        <div className="note" key={n.id}>
          <span>{n.text}</span>
          <button onClick={() => remove(n.id)} title="Delete">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}