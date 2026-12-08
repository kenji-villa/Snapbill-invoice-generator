import { NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import Editor from "./pages/Editor.jsx";
import History from "./pages/History.jsx";
import Settings from "./pages/Settings.jsx";
import Clients from "./pages/Clients.jsx";
import Catalog from "./pages/Catalog.jsx";

export default function App() {
  return (
    <div className="shell">
      <header className="topbar no-print">
        <NavLink to="/" className="brand">
          <img
            src={`${import.meta.env.BASE_URL}Logo.png`}
            alt=""
            width="28"
            height="28"
          />
          SnapBill
        </NavLink>
        <nav>
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/history">History</NavLink>
          <NavLink to="/clients">Clients</NavLink>
          <NavLink to="/catalog">Catalog</NavLink>
          <NavLink to="/settings">Settings</NavLink>
        </nav>
        <NavLink to="/new" className="btn btn-primary">
          New invoice
        </NavLink>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new" element={<Editor />} />
          <Route path="/edit/:id" element={<Editor />} />
          <Route path="/history" element={<History />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
}
