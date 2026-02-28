import React from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";

function SnippetCard({ snippet, onDelete }) {
  return (
    <article className="panel snippet-card">
      <div className="snippet-header">
        <h3>{snippet.title}</h3>
        <span className="badge">{snippet.language}</span>
      </div>
      <p>{snippet.description || "No description provided."}</p>
      <div className="snippet-footer">
        <small>
          Updated: {new Date(snippet.updated_at).toLocaleDateString()}
        </small>
        <div className="actions">
          <Link className="btn-secondary" to={`/snippets/${snippet.id}`}>
            View
          </Link>
          <button
            type="button"
            className="btn-danger"
            onClick={() => onDelete(snippet.id)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

SnippetCard.propTypes = {
  snippet: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    language: PropTypes.string.isRequired,
    updated_at: PropTypes.string.isRequired
  }).isRequired,
  onDelete: PropTypes.func.isRequired
};

export default SnippetCard;
