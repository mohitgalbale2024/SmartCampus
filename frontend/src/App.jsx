import { Link, Navigate, Route, Routes } from "react-router-dom";
import useAuth from "./context/useAuth";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import BrowseItemsPage from "./pages/BrowseItemsPage";
import ItemDetailsPage from "./pages/ItemDetailsPage";
import ReportItemPage from "./pages/ReportItemPage";
import MyItemsPage from "./pages/MyItemsPage";
import "./App.css";

function App() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="SmartCampus home">
          <span className="brand-mark" aria-hidden="true">
            SC
          </span>
          <span className="brand-copy">
            <strong>SmartCampus</strong>
            <span>Lost &amp; Found</span>
          </span>
        </Link>
        <span className="header-note">A little help goes a long way.</span>
        <nav className="app-nav" aria-label="Main navigation">
          <Link to="/items">Browse</Link>
          {isAuthenticated ? (
            <>
              <Link to="/report/lost">Report lost</Link>
              <Link to="/report/found">Report found</Link>
              <Link to="/my-items">My reports</Link>
              <button className="nav-logout" type="button" onClick={logout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link className="nav-register" to="/register">
                Join
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/items" element={<BrowseItemsPage />} />
          <Route path="/items/:id" element={<ItemDetailsPage />} />
          <Route element={<ProtectedRoute />}>
            <Route index element={<HomePage />} />
            <Route path="/report/:itemType" element={<ReportItemPage />} />
            <Route path="/my-items" element={<MyItemsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <span>Helping campus belongings find their way home.</span>
      </footer>
    </div>
  );
}

export default App;
