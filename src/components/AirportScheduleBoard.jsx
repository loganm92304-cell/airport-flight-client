import { useEffect, useMemo, useState } from "react";
import { airportApi } from "../services/airportApi";

export default function AirportScheduleBoard({
  airports,
  selectedAirportId,
  onSelectAirport,
  refreshTick,
}) {
  const [arrivals, setArrivals] = useState([]);
  const [departures, setDepartures] = useState([]);
  const [gates, setGates] = useState([]);
  const [airlineFilter, setAirlineFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeAirport = useMemo(
    () => airports.find((a) => String(a.id) === String(selectedAirportId)),
    [airports, selectedAirportId]
  );

  useEffect(() => {
    if (!selectedAirportId) return;
    let cancelled = false;

    async function loadBoard() {
      setLoading(true);
      setError("");
      try {
        const [arrData, depData, gateData] = await Promise.all([
          airportApi.getArrivalsByAirport(selectedAirportId),
          airportApi.getDeparturesByAirport(selectedAirportId),
          airportApi.getGates(selectedAirportId).catch(() => []),
        ]);
        if (!cancelled) {
          setArrivals(arrData);
          setDepartures(depData);
          setGates(Array.isArray(gateData) ? gateData : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load flight schedules.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBoard();
    return () => {
      cancelled = true;
    };
  }, [selectedAirportId, refreshTick]);

  const airlineChoices = useMemo(() => {
    const names = new Set();
    [...arrivals, ...departures].forEach((f) => {
      if (f.airline?.name) names.add(f.airline.name);
    });
    return ["ALL", ...Array.from(names)];
  }, [arrivals, departures]);

  const filterFlights = (list) => {
    const q = searchTerm.trim().toLowerCase();
    return list.filter((flight) => {
      const matchesAirline =
        airlineFilter === "ALL" || flight.airline?.name === airlineFilter;
      const matchesSearch =
        !q ||
        flight.flightNumber.toLowerCase().includes(q) ||
        (flight.airline?.name || "").toLowerCase().includes(q) ||
        (flight.gate?.gateNumber || "").toLowerCase().includes(q) ||
        (flight.aircraft?.type || "").toLowerCase().includes(q);
      return matchesAirline && matchesSearch;
    });
  };

  const renderBoard = (title, badgeModifier, flights) => (
    <div className="panel">
      <div className="panel-top">
        <h2>{title}</h2>
        <span className={`badge ${badgeModifier}`}>{flights.length}</span>
      </div>

      {flights.length === 0 ? (
        <p className="muted">No flights match the current filter.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Flight</th>
                <th>Airline</th>
                <th>Gate &amp; Terminal</th>
                <th>Aircraft</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {flights.map((f) => (
                <tr key={f.id}>
                  <td>
                    <strong>{f.flightNumber}</strong>
                  </td>
                  <td>
                    {f.airline
                      ? `${f.airline.name}${f.airline.code ? ` (${f.airline.code})` : ""}`
                      : "TBA"}
                  </td>
                  <td>
                    {f.gate
                      ? `Gate ${f.gate.gateNumber} · Term ${f.gate.terminal || "1"}`
                      : "TBA"}
                  </td>
                  <td>{f.aircraft ? f.aircraft.type : "TBA"}</td>
                  <td>{f.scheduledTime}</td>
                  <td>
                    <span className="status-tag">{f.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <section>
      <div className="toolbar panel">
        <div className="field">
          <label htmlFor="airport-select">Airport</label>
          <select
            id="airport-select"
            className="input"
            value={selectedAirportId}
            onChange={(e) => onSelectAirport(e.target.value)}
          >
            {airports.map((airport) => (
              <option key={airport.id} value={airport.id}>
                {airport.name} ({airport.code})
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="airline-select">Airline</label>
          <select
            id="airline-select"
            className="input"
            value={airlineFilter}
            onChange={(e) => setAirlineFilter(e.target.value)}
          >
            {airlineChoices.map((name) => (
              <option key={name} value={name}>
                {name === "ALL" ? "All Airlines" : name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="flight-search">Search Flight / Gate / Aircraft</label>
          <input
            id="flight-search"
            type="text"
            className="input"
            placeholder="e.g., AC602 or B4"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {activeAirport && (
          <div className="airport-card">
            <span className="code-pill">{activeAirport.code}</span>
            <div>
              <div className="airport-heading">{activeAirport.name}</div>
              <div className="muted">
                Gates:{" "}
                {gates.length > 0
                  ? gates.map((g) => g.gateNumber || g.gate_number).join(", ")
                  : "Standard terminal gates"}
              </div>
            </div>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading arrivals and departures...</p>
      ) : (
        <div className="grid-2">
          {renderBoard("Arrivals", "badge-arr", filterFlights(arrivals))}
          {renderBoard("Departures", "badge-dep", filterFlights(departures))}
        </div>
      )}
    </section>
  );
}