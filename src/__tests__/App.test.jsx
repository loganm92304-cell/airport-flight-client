import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import App from "../App";
import { airportApi } from "../services/airportApi";

vi.mock("../services/airportApi", () => ({
  airportApi: {
    getAirports: vi.fn(),
    getArrivalsByAirport: vi.fn(),
    getDeparturesByAirport: vi.fn(),
    getGates: vi.fn(),
    getAirlines: vi.fn(),
    getAircraft: vi.fn(),
    getCities: vi.fn(),
    getPassengers: vi.fn(),
    createAircraft: vi.fn(),
    createFlightSchedule: vi.fn(),
  },
}));

describe("SkyTrack React Frontend", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    airportApi.getAirports.mockResolvedValue([
      { id: 1, name: "St. John's International", code: "YYT" },
      { id: 2, name: "Halifax Stanfield", code: "YHZ" },
    ]);
    airportApi.getArrivalsByAirport.mockImplementation((id) =>
      Promise.resolve(
        String(id) === "2"
          ? [
              {
                id: 101,
                flightNumber: "AC602",
                scheduledTime: "14:30",
                status: "On Time",
                airline: { name: "Air Canada", code: "AC" },
                gate: { gateNumber: "B4", terminal: "1" },
                aircraft: { type: "Boeing 737" },
              },
            ]
          : []
      )
    );
    airportApi.getDeparturesByAirport.mockResolvedValue([]);
    airportApi.getGates.mockResolvedValue([{ id: 1, gateNumber: "B4", terminal: "1" }]);
  });

  it("signs in and switches between airports to display flights", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    const select = await screen.findByLabelText(/Airport/i);
    fireEvent.change(select, { target: { value: "2" } });

    await waitFor(() => {
      expect(screen.getByText("AC602")).toBeInTheDocument();
      expect(screen.getByText(/Air Canada \(AC\)/)).toBeInTheDocument();
      expect(screen.getByText(/Gate B4/)).toBeInTheDocument();
    });
  });
});