const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function requestJson(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const details = await response.text().catch(() => "");
    throw new Error(
      `HTTP ${response.status} on ${endpoint}${details ? `: ${details}` : ""}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function normalizeFlight(raw, fallbackType = "FLIGHT") {
  return {
    id: raw.id ?? `${raw.flightNumber || raw.flight_number || "FLT"}-${Math.random()}`,
    flightNumber: raw.flightNumber || raw.flight_number || raw.code || "N/A",
    movementType: raw.movementType || raw.movement_type || raw.type || fallbackType,
    scheduledTime:
      raw.scheduledTime ||
      raw.scheduled_time ||
      raw.departureTime ||
      raw.arrivalTime ||
      raw.time ||
      "TBA",
    status: raw.status || "Scheduled",
    airline: raw.airline
      ? {
          id: raw.airline.id,
          name: raw.airline.name || raw.airline.airlineName || "Airline",
          code: raw.airline.code || raw.airline.iataCode || "",
        }
      : raw.airlineName || raw.airline_name
      ? { name: raw.airlineName || raw.airline_name, code: "" }
      : null,
    gate: raw.gate
      ? {
          id: raw.gate.id,
          gateNumber:
            raw.gate.gateNumber || raw.gate.gate_number || raw.gate.number || "TBA",
          terminal: raw.gate.terminal || raw.gate.terminalName || "1",
        }
      : raw.gateNumber || raw.gate_number
      ? {
          gateNumber: raw.gateNumber || raw.gate_number,
          terminal: raw.terminal || "1",
        }
      : null,
    aircraft: raw.aircraft
      ? {
          id: raw.aircraft.id,
          type: raw.aircraft.type || raw.aircraft.model || raw.aircraft.name || "Aircraft",
          airlineName: raw.aircraft.airlineName || raw.aircraft.airline_name || "",
        }
      : raw.aircraftType || raw.aircraft_type
      ? { type: raw.aircraftType || raw.aircraft_type }
      : null,
  };
}

export const airportApi = {
  getAirports: () => requestJson("/airports"),

  async getArrivalsByAirport(airportId) {
    const data = await requestJson(`/api/airports/${airportId}/arrivals`);
    return Array.isArray(data)
      ? data.map((item) => normalizeFlight(item, "ARRIVAL"))
      : [];
  },

  async getDeparturesByAirport(airportId) {
    const data = await requestJson(`/api/airports/${airportId}/departures`);
    return Array.isArray(data)
      ? data.map((item) => normalizeFlight(item, "DEPARTURE"))
      : [];
  },

  getAirlines: () => requestJson("/api/airlines"),

  getGates: (airportId) =>
    requestJson(airportId ? `/api/gates?airportId=${airportId}` : "/api/gates"),

  getCities: () => requestJson("/cities"),
  getPassengers: () => requestJson("/passengers"),
  getAircraft: () => requestJson("/aircraft"),

  createAircraft: (payload) =>
    requestJson("/aircraft", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  createFlightSchedule: (payload) =>
    requestJson("/api/schedules", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};