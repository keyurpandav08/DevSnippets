import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import LanguageChart from "../components/LanguageChart";
import { getSnippets } from "../services/api";

function Dashboard() {
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await getSnippets();
        setSnippets(data);
      } catch (err) {
        setError(err.response?.data?.error || "Could not load dashboard stats.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const languageData = useMemo(() => {
    const counts = snippets.reduce((acc, snippet) => {
      acc[snippet.language] = (acc[snippet.language] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([language, count]) => ({ language, count }));
  }, [snippets]);

  const avgScore = useMemo(() => {
    const reviewed = snippets.filter((snippet) => Number.isInteger(snippet.ai_score));
    if (reviewed.length === 0) {
      return "N/A";
    }
    const total = reviewed.reduce((sum, snippet) => sum + snippet.ai_score, 0);
    return (total / reviewed.length).toFixed(1);
  }, [snippets]);

  const recent = useMemo(() => {
    return [...snippets]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);
  }, [snippets]);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <main>
      <div className="inline-actions">
        <Link className="btn-secondary" to="/">
          Back to Home
        </Link>
      </div>
      <h1>Dashboard</h1>
      {error && <p className="error-text">{error}</p>}
      <section className="stats-grid">
        <article className="panel stat-card">
          <h3>Total Snippets</h3>
          <p className="stat-value">{snippets.length}</p>
        </article>
        <article className="panel stat-card">
          <h3>Average AI Score</h3>
          <p className="stat-value">{avgScore}</p>
        </article>
      </section>
      <LanguageChart data={languageData} />
      <section className="panel">
        <h3>Recent Activity</h3>
        {recent.length === 0 ? (
          <p>No snippets yet.</p>
        ) : (
          <ul className="recent-list">
            {recent.map((snippet) => (
              <li key={snippet.id}>
                <strong>{snippet.title}</strong> ({snippet.language}) -{" "}
                {new Date(snippet.created_at).toLocaleString()}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
