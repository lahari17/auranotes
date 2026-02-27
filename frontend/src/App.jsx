import React, { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AppLayout from './layouts/AppLayout';
import Dashboard from './pages/Dashboard';
import NoteEditor from './pages/NoteEditor';
import Search from './pages/Search';

function AppRoutes() {
  return (
    <div className="text-slate-900 dark:text-slate-100 min-h-screen font-sans selection:bg-indigo-200 dark:selection:bg-indigo-900">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="notebooks/:notebookId" element={<Dashboard />} />
          <Route path="tags/:tagId" element={<Dashboard />} />
          <Route path="search" element={<Search />} />
          <Route path="notes/:id" element={<NoteEditor />} />
        </Route>
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
