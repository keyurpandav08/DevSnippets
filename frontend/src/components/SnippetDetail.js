import React from "react";
import PropTypes from "prop-types";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";

function SnippetDetail({ snippet }) {
  return (
    <section className="panel">
      <div className="snippet-header">
        <h2>{snippet.title}</h2>
        <span className="badge">{snippet.language}</span>
      </div>
      <p>{snippet.description || "No description provided."}</p>
      <SyntaxHighlighter language={snippet.language} style={oneLight} showLineNumbers>
        {snippet.code_content}
      </SyntaxHighlighter>
    </section>
  );
}

SnippetDetail.propTypes = {
  snippet: PropTypes.shape({
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    language: PropTypes.string.isRequired,
    code_content: PropTypes.string.isRequired
  }).isRequired
};

export default SnippetDetail;
