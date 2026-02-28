import React from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import Create from "./pages/Create";
import Dashboard from "./pages/Dashboard";
import Detail from "./pages/Detail";
import Home from "./pages/Home";

function App() {
  return (
    <ErrorBoundary>
      <div className="app-shell">
        <header className="top-nav">
          <div className="brand">
            <h2>DevSnippets</h2>
          </div>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/create">Create</Link>
            <Link to="/dashboard">Dashboard</Link>
          </nav>
        </header>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<Create />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/snippets/:id" element={<Detail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ErrorBoundary>
  );
}

export default App;
