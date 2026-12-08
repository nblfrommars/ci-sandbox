import { useEffect, useState, type FormEvent } from "react";

type Note = { id: string; text: string };

export default function DemoNotes() {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [text, setText] = useState("");
  const [loadingError, setLoadingError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/demo-notes", { signal: controller.signal });
        if (!response.ok) throw new Error("Could not load notes");
        const items: Note[] = await response.json();
        if (!controller.signal.aborted) setNotes(items);
      } catch {
        if (!controller.signal.aborted) setLoadingError(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  async function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !notes || saving) return;
    setSaving(true);
    setSaveError(false);
    try {
      const response = await fetch("/api/demo-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      if (!response.ok) throw new Error("Could not add the note");
      const note: Note = await response.json();
      setNotes((items) => [note, ...(items ?? [])]);
      setText("");
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="work-items" aria-labelledby="demo-notes-heading">
      <h2 id="demo-notes-heading">Demo notes</h2>
      {loadingError ? (
        <>
          <p role="alert">Could not load notes.</p>
          <button type="button" onClick={() => {
            setLoadingError(false);
            setAttempt((value) => value + 1);
          }}>
            Retry loading notes
          </button>
        </>
      ) : notes === null ? (
        <p role="status">Loading notes...</p>
      ) : (
        <>
          <form onSubmit={addNote}>
            <label htmlFor="demo-note">New note</label>{" "}
            <input id="demo-note" value={text} maxLength={120} required disabled={saving}
              onChange={(event) => setText(event.target.value)} />{" "}
            <button type="submit" disabled={saving || !text.trim()}>
              {saving ? "Adding note..." : "Add note"}
            </button>
          </form>
          {saveError && <p role="alert">Could not save the note.</p>}
          {notes.length ? (
            <ul aria-label="Saved notes">{notes.map((note) => <li key={note.id}>{note.text}</li>)}</ul>
          ) : (
            <p>No notes yet.</p>
          )}
        </>
      )}
    </section>
  );
}
