import { useEffect, useState } from "react";
import { airportApi } from "../services/airportApi";

export default function RelationalQueries() {
  const [cities, setCities] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [aircraftList, setAircraftList] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadQueries() {
      setLoading(true);
      setError("");
      try {
        const [c, p, a, al] = await Promise.all([
          airportApi.getCities(),
          airportApi.getPassengers(),
          airportApi.getAircraft(),
          airportApi.getAirlines().catch(() => []),
        ]);
        if (!cancelled) {
          setCities(Array.isArray(c) ? c : []);
          setPassengers(Array.isArray(p) ? p : []);
          setAircraftList(Array.isArray(a) ? a : []);
          setAirlines(Array.isArray(al) ? al : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load relational data.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadQueries();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p className="muted">Loading relational queries...</p>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const usedAirports = Array.from(
    new Map(
      passengers.flatMap((p) =>
        (p.aircraft || []).flatMap((craft) =>
          (craft.airports || []).map((ap) => [ap.id || `${ap.name}-${ap.code}`, ap])
        )
      )
    ).values()
  );

  return (
    <section className="grid-2">
      <div className="panel">
        <h2>1. What airports are in each city?</h2>
        <ul className="clean-list">
          {cities.map((city) => (
            <li key={city.id}>
              <strong>{city.name}:</strong>{" "}
              {city.airports?.length
                ? city.airports.map((a) => `${a.name} (${a.code})`).join(", ")
                : "None"}
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <h2>2. What aircraft has each passenger flown on?</h2>
        <ul className="clean-list">
          {passengers.map((p) => (
            <li key={p.id}>
              <strong>
                {p.firstName || p.first_name} {p.lastName || p.last_name}:
              </strong>{" "}
              {p.aircraft?.length
                ? p.aircraft
                    .map(
                      (c) =>
                        `${c.type || c.model} (${c.airlineName || c.airline_name || "Airline"})`
                    )
                    .join(", ")
                : "None"}
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <h2>3. What airports does each aircraft take off from &amp; land at?</h2>
        <ul className="clean-list">
          {aircraftList.map((craft) => (
            <li key={craft.id}>
              <strong>
                {craft.type || craft.model} [
                {craft.airlineName || craft.airline_name || "Airline"}]:
              </strong>{" "}
              {craft.airports?.length
                ? craft.airports.map((a) => `${a.name} (${a.code})`).join(", ")
                : "None"}
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <h2>4. What airports have passengers used?</h2>
        <div className="chip-wrap">
          {usedAirports.length ? (
            usedAirports.map((ap) => (
              <span key={ap.id || ap.code} className="chip">
                {ap.name} ({ap.code})
              </span>
            ))
          ) : (
            <span className="muted">No passenger airport usage recorded.</span>
          )}
        </div>

        <h3 className="section-sub">Airlines</h3>
        <div className="chip-wrap">
          {airlines.map((al) => (
            <span key={al.id} className="chip">
              {al.name} {al.code ? `(${al.code})` : ""}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}