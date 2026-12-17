import { useEffect, useState } from "react";
import { airportApi } from "../services/airportApi";

export default function AdminConsole({ airports, selectedAirportId, onDataChanged }) {
  const [airlines, setAirlines] = useState([]);
  const [gates, setGates] = useState([]);
  const [aircraftList, setAircraftList] = useState([]);

  const [flightNumber, setFlightNumber] = useState("");
  const [movementType, setMovementType] = useState("DEPARTURE");
  const [airportId, setAirportId] = useState(selectedAirportId || "");
  const [airlineId, setAirlineId] = useState("");
  const [gateId, setGateId] = useState("");
  const [aircraftId, setAircraftId] = useState("");
  const [scheduledTime, setScheduledTime] = useState("16:15");
  const [status, setStatus] = useState("On Time");

  const [aircraftType, setAircraftType] = useState("");
  const [airlineName, setAirlineName] = useState("");
  const [numberOfPassengers, setNumberOfPassengers] = useState("180");
  const [selectedAirportIds, setSelectedAirportIds] = useState([]);

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (selectedAirportId && !airportId) {
      setAirportId(String(selectedAirportId));
    }
  }, [selectedAirportId, airportId]);

  useEffect(() => {
    let cancelled = false;
    async function loadLists() {
      const [al, gt, ac] = await Promise.all([
        airportApi.getAirlines().catch(() => []),
        airportApi.getGates().catch(() => []),
        airportApi.getAircraft().catch(() => []),
      ]);
      if (cancelled) return;
      setAirlines(Array.isArray(al) ? al : []);
      setGates(Array.isArray(gt) ? gt : []);
      setAircraftList(Array.isArray(ac) ? ac : []);

      if (al?.[0]?.id && !airlineId) setAirlineId(String(al[0].id));
      if (gt?.[0]?.id && !gateId) setGateId(String(gt[0].id));
      if (ac?.[0]?.id && !aircraftId) setAircraftId(String(ac[0].id));
    }
    loadLists();
    return () => {
      cancelled = true;
    };
  }, [airlineId, gateId, aircraftId]);

  const toggleAirport = (idStr) => {
    setSelectedAirportIds((prev) =>
      prev.includes(idStr) ? prev.filter((x) => x !== idStr) : [...prev, idStr]
    );
  };

  const handleCreateFlight = async (e) => {
    e.preventDefault();
    setNotice("");
    setError("");
    setBusy(true);
    try {
      await airportApi.createFlightSchedule({
        flightNumber: flightNumber.trim(),
        movementType,
        scheduledTime: scheduledTime.trim(),
        status: status.trim(),
        airport: airportId ? { id: Number(airportId) } : null,
        airline: airlineId ? { id: Number(airlineId) } : null,
        gate: gateId ? { id: Number(gateId) } : null,
        aircraft: aircraftId ? { id: Number(aircraftId) } : null,
      });
      setFlightNumber("");
      setNotice(`Added ${movementType.toLowerCase()} flight.`);
      onDataChanged?.();
    } catch (err) {
      setError(err.message || "Could not add flight.");
    } finally {
      setBusy(false);
    }
  };

  const handleCreateAircraft = async (e) => {
    e.preventDefault();
    setNotice("");
    setError("");
    setBusy(true);
    try {
      const linkedAirports = airports
        .filter((a) => selectedAirportIds.includes(String(a.id)))
        .map((a) => ({ id: a.id }));

      const created = await airportApi.createAircraft({
        type: aircraftType.trim(),
        airlineName: airlineName.trim(),
        numberOfPassengers: Number(numberOfPassengers) || 0,
        airports: linkedAirports,
      });
      setAircraftType("");
      setAirlineName("");
      setSelectedAirportIds([]);
      if (created) {
        setAircraftList((prev) => [...prev, created]);
      }
      setNotice("Added aircraft to fleet.");
      onDataChanged?.();
    } catch (err) {
      setError(err.message || "Could not add aircraft.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-2">
        <form className="panel stack-form" onSubmit={handleCreateFlight}>
          <h2>Add New Flight</h2>

          <label htmlFor="flt-num">Flight Number</label>
          <input
            id="flt-num"
            type="text"
            required
            className="input"
            placeholder="e.g., AC604"
            value={flightNumber}
            onChange={(e) => setFlightNumber(e.target.value)}
          />

          <label htmlFor="flt-type">Flight Direction</label>
          <select
            id="flt-type"
            className="input"
            value={movementType}
            onChange={(e) => setMovementType(e.target.value)}
          >
            <option value="ARRIVAL">ARRIVAL</option>
            <option value="DEPARTURE">DEPARTURE</option>
          </select>

          <label htmlFor="flt-airport">Airport</label>
          <select
            id="flt-airport"
            className="input"
            value={airportId}
            onChange={(e) => setAirportId(e.target.value)}
          >
            {airports.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.code})
              </option>
            ))}
          </select>

          <label htmlFor="flt-airline">Airline</label>
          <select
            id="flt-airline"
            className="input"
            value={airlineId}
            onChange={(e) => setAirlineId(e.target.value)}
          >
            {airlines.length === 0 ? (
              <option value="">No airlines loaded</option>
            ) : (
              airlines.map((al) => (
                <option key={al.id} value={al.id}>
                  {al.name} {al.code ? `(${al.code})` : ""}
                </option>
              ))
            )}
          </select>

          <label htmlFor="flt-gate">Gate</label>
          <select
            id="flt-gate"
            className="input"
            value={gateId}
            onChange={(e) => setGateId(e.target.value)}
          >
            {gates.length === 0 ? (
              <option value="">No gates loaded</option>
            ) : (
              gates.map((g) => (
                <option key={g.id} value={g.id}>
                  Gate {g.gateNumber || g.gate_number} (Term {g.terminal || "1"})
                </option>
              ))
            )}
          </select>

          <label htmlFor="flt-aircraft">Aircraft</label>
          <select
            id="flt-aircraft"
            className="input"
            value={aircraftId}
            onChange={(e) => setAircraftId(e.target.value)}
          >
            {aircraftList.length === 0 ? (
              <option value="">No aircraft loaded</option>
            ) : (
              aircraftList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.type || c.model} — {c.airlineName || c.airline_name || "Fleet"}
                </option>
              ))
            )}
          </select>

          <div className="row-2">
            <div className="field">
              <label htmlFor="flt-time">Scheduled Time</label>
              <input
                id="flt-time"
                type="text"
                className="input"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="flt-status">Status</label>
              <input
                id="flt-status"
                type="text"
                className="input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? "Saving..." : "Add Flight"}
          </button>
        </form>

        <form className="panel stack-form" onSubmit={handleCreateAircraft}>
          <h2>Add New Aircraft</h2>

          <label htmlFor="ac-type">Aircraft Type</label>
          <input
            id="ac-type"
            type="text"
            required
            className="input"
            placeholder="e.g., Boeing 737 MAX 8"
            value={aircraftType}
            onChange={(e) => setAircraftType(e.target.value)}
          />

          <label htmlFor="ac-airline">Operating Airline</label>
          <input
            id="ac-airline"
            type="text"
            required
            className="input"
            placeholder="e.g., Air Canada"
            value={airlineName}
            onChange={(e) => setAirlineName(e.target.value)}
          />

          <label htmlFor="ac-cap">Passenger Capacity</label>
          <input
            id="ac-cap"
            type="number"
            min="1"
            className="input"
            value={numberOfPassengers}
            onChange={(e) => setNumberOfPassengers(e.target.value)}
          />

          <span className="field-label">Operating Airports</span>
          <div className="check-list">
            {airports.map((a) => (
              <label key={a.id} className="check-row">
                <input
                  type="checkbox"
                  checked={selectedAirportIds.includes(String(a.id))}
                  onChange={() => toggleAirport(String(a.id))}
                />
                <span>
                  {a.name} ({a.code})
                </span>
              </label>
            ))}
          </div>

          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? "Saving..." : "Add Aircraft"}
          </button>
        </form>
      </div>
    </section>
  );
}