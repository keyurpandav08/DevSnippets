import React from "react";
import PropTypes from "prop-types";

function FilterBar({ filters, onChange }) {
  return (
    <section className="panel filter-grid">
      <div>
        <label htmlFor="search">Search</label>
        <input
          id="search"
          name="search"
          value={filters.search}
          onChange={onChange}
          placeholder="Search title or description"
        />
      </div>
      <div>
        <label htmlFor="language">Language</label>
        <select id="language" name="language" value={filters.language} onChange={onChange}>
          <option value="">All</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="javascript">JavaScript</option>
          <option value="sql">SQL</option>
        </select>
      </div>
    </section>
  );
}

FilterBar.propTypes = {
  filters: PropTypes.shape({
    search: PropTypes.string,
    language: PropTypes.string
  }).isRequired,
  onChange: PropTypes.func.isRequired
};

export default FilterBar;
