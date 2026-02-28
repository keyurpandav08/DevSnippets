import React from "react";
import PropTypes from "prop-types";

function AIReviewPanel({ analysis, loading, onAnalyze }) {
  return (
    <section className="panel">
      <div className="ai-header">
        <h3>AI Code Review</h3>
        <button className="btn-primary" type="button" onClick={onAnalyze} disabled={loading}>
          {loading ? "Analyzing..." : "Analyze Code"}
        </button>
      </div>
      {analysis ? (
        <div>
          <p className="score">Overall Score: {analysis.score}/10</p>
          {analysis.summary && <p>{analysis.summary}</p>}
          {analysis.source && <p><strong>Engine:</strong> {analysis.source}</p>}
          <ul className="feedback-list">
            {analysis.suggestions.map((item, index) => (
              <li key={`${item.line}-${index}`}>
                <strong>Line {item.line}:</strong> {item.message}{" "}
                {item.category && <em>[{item.category}] </em>}
                <span className={`severity-${item.severity}`}>({item.severity})</span>
                {item.improvement && (
                  <div>
                    <strong>Improve:</strong> {item.improvement}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p>Run analysis to get score and targeted suggestions.</p>
      )}
    </section>
  );
}

AIReviewPanel.propTypes = {
  analysis: PropTypes.shape({
    score: PropTypes.number.isRequired,
    summary: PropTypes.string,
    source: PropTypes.string,
    suggestions: PropTypes.arrayOf(
      PropTypes.shape({
        line: PropTypes.number.isRequired,
        message: PropTypes.string.isRequired,
        category: PropTypes.string,
        improvement: PropTypes.string,
        severity: PropTypes.string.isRequired
      })
    ).isRequired
  }),
  loading: PropTypes.bool,
  onAnalyze: PropTypes.func.isRequired
};

AIReviewPanel.defaultProps = {
  analysis: null,
  loading: false
};

export default AIReviewPanel;
