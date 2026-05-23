import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";
import { useLocation } from "react-router-dom";

function App() {
  const { pathname } = useLocation();
  const isWorkspace = /^\/(customer|staff|manager|owner)\//.test(pathname);
  const isAuth = /^\/(login|register)/.test(pathname);

  return (
    <>
      {!isWorkspace && !isAuth && <Navbar />}
      <main className={isWorkspace ? "app-workspace" : isAuth ? "auth-shell-page" : "container app-body"}>
        <AppRoutes />
      </main>
      {!isWorkspace && !isAuth && (
        <footer className="public-footer">
          <div className="public-footer-inner">
            <div className="footer-brand">
              <img src="/Averon Drive Logo.png" alt="Averon Drive" />
              <p>© 2026 Averon Drive Mobility. All rights reserved.</p>
            </div>
            <nav className="footer-links">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Help Center</a>
              <a href="#">Fleet Partnerships</a>
            </nav>
          </div>
        </footer>
      )}
    </>
  );
}

export default App;
