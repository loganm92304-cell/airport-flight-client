import { useEffect, useState } from "react";
import { airportApi } from "./services/airportApi";
import Login from "./components/Login";
import AirportScheduleBoard from "./components/AirportScheduleBoard";
import AdminConsole from "./components/AdminConsole";
import RelationalQueries from "./components/RelationalQueries";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [airports, setAirports] = useState([]);
  const [selectedAirportId, setSelectedAirportId] = useState("");
  const [activeTab, setActiveTab] = useState("board");
  const [refreshTick, setRefreshTick] = useState(0);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function fetchAirports() {
      try {
        const list = await airportApi.getAirports();
        if (!cancelled && Array.isArray(list) && list.length > 0) {
          setAirports(list);
          setSelectedAirportId(String(list[0].id));
        }
      } catch {
        if (!cancelled) {
          setApiError(
            "Could not connect to Spring Boot backend. Check that the backend is running and CORS is enabled."
          );
        }
      }
    }

    fetchAirports();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) {
    return <Login onLoginSuccess={setUser} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>SkyTrack Airport Control</h1>
          <p className="muted">Signed in as {user.email}</p>
        </div>

        <nav className="tabs">
          <button
            type="button"
            className={activeTab === "board" ? "tab active" : "tab"}
            onClick={() => setActiveTab("board")}
          >
            Flight Board
          </button>
          <button
            type="button"
            className={activeTab === "admin" ? "tab active" : "tab"}
            onClick={() => setActiveTab("admin")}
          >
            Admin
          </button>
          <button
            type="button"
            className={activeTab === "queries" ? "tab active" : "tab"}
            onClick={() => setActiveTab("queries")}
          >
            Sprint Queries
          </button>
          <button
            type="button"
            className="tab signout"
            onClick={() => setUser(null)}
          >
            Sign Out
          </button>
        </nav>
      </header>

      <main>
        {apiError && <div className="alert alert-error">{apiError}</div>}

        {activeTab === "board" && (
          <AirportScheduleBoard
            airports={airports}
            selectedAirportId={selectedAirportId}
            onSelectAirport={setSelectedAirportId}
            refreshTick={refreshTick}
          />
        )}

        {activeTab === "admin" && (
          <AdminConsole
            airports={airports}
            selectedAirportId={selectedAirportId}
            onDataChanged={() => setRefreshTick((n) => n + 1)}
          />
        )}

        {activeTab === "queries" && <RelationalQueries />}
      </main>
    </div>
  );
}