import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SnippetForm from "../components/SnippetForm";
import { createSnippet } from "../services/api";

function Create() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (payload) => {
    try {
      setLoading(true);
      const result = await createSnippet(payload);
      navigate(`/snippets/${result.id}`);
    } catch (err) {
      setError(err.response?.data?.error || "Create failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <Link className="btn-secondary" to="/">
        Back to Home
      </Link>
      <h1>Create Snippet</h1>
      {error && <p className="error-text">{error}</p>}
      <SnippetForm onSubmit={handleSubmit} loading={loading} submitLabel="Create Snippet" />
    </main>
  );
}

export default Create;
