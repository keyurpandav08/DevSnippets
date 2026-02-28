import React, { useState } from "react";
import PropTypes from "prop-types";

const languageOptions = ["python", "java", "javascript", "sql"];

function SnippetForm({ initialValues, onSubmit, loading, submitLabel }) {
  const [form, setForm] = useState({
    title: initialValues.title || "",
    description: initialValues.description || "",
    code_content: initialValues.code_content || "",
    language: initialValues.language || "python"
  });
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.code_content.trim()) {
      setError("Title and code content are required.");
      return;
    }
    setError("");
    await onSubmit(form);
  };

  return (
    <form className="panel form-grid" onSubmit={handleSubmit}>
      <h2>{submitLabel}</h2>
      {error && <p className="error-text">{error}</p>}
      <label htmlFor="title">Title</label>
      <input
        id="title"
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder="Snippet title"
      />
      <label htmlFor="language">Language</label>
      <select id="language" name="language" value={form.language} onChange={handleChange}>
        {languageOptions.map((language) => (
          <option key={language} value={language}>
            {language}
          </option>
        ))}
      </select>
      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        name="description"
        rows={3}
        value={form.description}
        onChange={handleChange}
        placeholder="Optional context"
      />
      <label htmlFor="code_content">Code</label>
      <textarea
        id="code_content"
        name="code_content"
        rows={14}
        value={form.code_content}
        onChange={handleChange}
        placeholder="Paste your code here..."
      />
      <button className="btn-primary" type="submit" disabled={loading}>
        {loading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

SnippetForm.propTypes = {
  initialValues: PropTypes.shape({
    title: PropTypes.string,
    description: PropTypes.string,
    code_content: PropTypes.string,
    language: PropTypes.string
  }),
  onSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  submitLabel: PropTypes.string
};

SnippetForm.defaultProps = {
  initialValues: {},
  loading: false,
  submitLabel: "Save Snippet"
};

export default SnippetForm;
