import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AIReviewPanel from "../components/AIReviewPanel";
import SnippetDetail from "../components/SnippetDetail";
import SnippetForm from "../components/SnippetForm";
import { analyzeSnippet, deleteSnippet, getSnippet, updateSnippet } from "../services/api";

function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [snippet, setSnippet] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const parseCachedAnalysis = (snippetData) => {
    if (!snippetData.ai_feedback) {
      return null;
    }

    try {
      const parsed = JSON.parse(snippetData.ai_feedback);
      if (Array.isArray(parsed)) {
        // Backward compatibility with older format that stored only suggestions.
        return {
          score: snippetData.ai_score || 0,
          summary: "Legacy analysis loaded from cache.",
          source: "static",
          suggestions: parsed
        };
      }
      return {
        score: parsed.score || snippetData.ai_score || 0,
        summary: parsed.summary || "",
        source: parsed.source || "static",
        suggestions: parsed.suggestions || []
      };
    } catch (parseError) {
      return null;
    }
  };

  const loadSnippet = async () => {
    try {
      setLoading(true);
      const data = await getSnippet(id);
      setSnippet(data);
      setAnalysis(parseCachedAnalysis(data));
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Could not load snippet.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSnippet();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSave = async (payload) => {
    try {
      setSaveLoading(true);
      await updateSnippet(id, payload);
      setEditing(false);
      await loadSnippet();
    } catch (err) {
      setError(err.response?.data?.error || "Update failed.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAnalyze = async () => {
    try {
      setAnalyzeLoading(true);
      const result = await analyzeSnippet(id);
      setAnalysis({
        score: result.score,
        summary: result.summary || "",
        source: result.source || "static",
        suggestions: result.suggestions || []
      });
      await loadSnippet();
    } catch (err) {
      setError(err.response?.data?.error || "Analysis failed.");
    } finally {
      setAnalyzeLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm("Delete this snippet permanently?");
    if (!confirmed) {
      return;
    }
    try {
      await deleteSnippet(id);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Delete failed.");
    }
  };

  if (loading) {
    return <p>Loading snippet...</p>;
  }

  if (!snippet) {
    return <p className="error-text">Snippet not found.</p>;
  }

  return (
    <main>
      <div className="inline-actions">
        <Link className="btn-secondary" to="/">
          Back to Home
        </Link>
        <button className="btn-secondary" type="button" onClick={() => setEditing((prev) => !prev)}>
          {editing ? "Cancel Edit" : "Edit Snippet"}
        </button>
        <button className="btn-danger" type="button" onClick={handleDelete}>
          Delete
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
      {editing ? (
        <SnippetForm
          initialValues={snippet}
          onSubmit={handleSave}
          loading={saveLoading}
          submitLabel="Update Snippet"
        />
      ) : (
        <SnippetDetail snippet={snippet} />
      )}
      <AIReviewPanel analysis={analysis} loading={analyzeLoading} onAnalyze={handleAnalyze} />
    </main>
  );
}

export default Detail;
