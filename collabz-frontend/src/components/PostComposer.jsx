// src/components/PostComposer.jsx
import React, { useEffect, useMemo, useState } from "react";

const API_BASE = "http://localhost:5269";

export default function PostComposer({ onCreated, onCancel }) {
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("Public"); // Public | Private | Department
  const [departmentId, setDepartmentId] = useState("");
  const [departments, setDepartments] = useState([]);

  const [mediaFiles, setMediaFiles] = useState([]); // File[]
  const [media, setMedia] = useState([]); // [{url, caption}]
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // load departments once
  useEffect(() => {
    const loadDepts = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/departments`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          setDepartments(Array.isArray(data) ? data : []);
        }
      } catch {
        // ignore silently
      }
    };
    loadDepts();
  }, [token]);

  const needsDept = visibility === "Department";
  const canSubmit = useMemo(() => {
    if (!title.trim() || !content.trim()) return false;
    if (needsDept && !departmentId) return false;
    return true;
  }, [title, content, needsDept, departmentId]);

  async function uploadFiles() {
    if (mediaFiles.length === 0) return [];
    const uploaded = [];

    for (const file of mediaFiles) {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch(`${API_BASE}/api/Uploads/images`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json(); // assume { url: "/uploads/xxx.ext" }
      uploaded.push({ url: data.url, caption: file.name });
    }
    return uploaded;
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit || sending) return;

    setError("");
    setSending(true);
    try {
      const uploaded = await uploadFiles();
      const payload = {
        title: title.trim(),
        content: content.trim(),
        visibility,
        departmentId: needsDept ? departmentId : null,
        media: [...uploaded, ...media],
      };

      const res = await fetch(`${API_BASE}/api/Posts`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let msg = "Failed to create post.";
        try {
          const errJson = await res.json();
          if (errJson?.title) msg = errJson.title;
          if (errJson?.detail) msg = errJson.detail;
        } catch {}
        throw new Error(msg);
      }

      const created = await res.json();
      onCreated?.(created);

      // reset form
      setTitle("");
      setContent("");
      setVisibility("Public");
      setDepartmentId("");
      setMediaFiles([]);
      setMedia([]);
    } catch (err) {
      setError(err.message || "Failed to create post.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div className="rounded bg-rose-50 text-rose-700 px-3 py-2 text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-3">
        <input
          className="w-full border rounded-lg px-3 py-2"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={160}
        />
        <textarea
          className="w-full border rounded-lg px-3 py-2 min-h-[120px]"
          placeholder="What's happening?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      {/* Visibility + Department */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
          className="border rounded-lg px-3 py-2 w-full sm:w-48"
        >
          <option value="Public">Public</option>
          {/* <option value="Private">Private</option> */}
          <option value="Department">Department-only</option>
        </select>

        {visibility === "Department" && (
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="border rounded-lg px-3 py-2 w-full sm:w-72"
          >
            <option value="">Select department…</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Media upload */}
      <div className="grid gap-2">
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setMediaFiles(Array.from(e.target.files || []))}
          className="block w-full text-sm"
        />
        {mediaFiles.length > 0 && (
          <div className="text-xs text-slate-600">
            {mediaFiles.length} file(s) selected
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={!canSubmit || sending}
          className="bg-black text-white px-4 py-2 rounded-lg disabled:opacity-60"
        >
          {sending ? "Posting…" : "Post"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}




