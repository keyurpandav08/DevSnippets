import React, { useEffect, useState } from "react";
import SnippetCard from "../components/SnippetCard";
import FilterBar from "../components/FilterBar";
import { deleteSnippet, getSnippets } from "../services/api";

function Home() {
  const [snippets, setSnippets] = useState([]);
  const [filters, setFilters] = useState({ language: "", search: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSnippets = async (params = filters) => {
    try {
      setLoading(true);
      const data = await getSnippets({
        language: params.language || undefined,
        search: params.search || undefined
      });
      setSnippets(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load snippets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSnippets(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.language, filters.search]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (snippetId) => {
    const confirmed = window.confirm("Delete this snippet permanently?");
    if (!confirmed) {
      return;
    }
    try {
      await deleteSnippet(snippetId);
      await loadSnippets();
    } catch (err) {
      setError(err.response?.data?.error || "Delete failed.");
    }
  };

  return (
    <main>
      <h1>DevSnippets</h1>
      <p className="page-subtitle">Manage local snippets with quick AI review checks.</p>
      <FilterBar filters={filters} onChange={handleFilterChange} />
      {loading && <p>Loading snippets...</p>}
      {error && <p className="error-text">{error}</p>}
      <section className="card-grid">
        {!loading &&
          snippets.map((snippet) => (
            <SnippetCard key={snippet.id} snippet={snippet} onDelete={handleDelete} />
          ))}
      </section>
    </main>
  );
}

export default Home;
