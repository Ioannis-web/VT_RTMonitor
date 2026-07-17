import { useCallback, useEffect, useMemo, useState } from "react";
import { APIProvider } from "@vis.gl/react-google-maps";
import { supabase } from "../lib/supabaseClient";
import { GOOGLE_MAPS_API_KEY } from "../config/maps";
import { computeRouteStats, filterValidPoints } from "../utils/geo";
import MissingApiKeyNotice from "../components/MissingApiKeyNotice";
import RouteHistoryMap from "../components/RouteHistoryMap";

export default function VehicleRouteHistoryPage() {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [routePoints, setRoutePoints] = useState([]);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const loadVehicles = useCallback(async () => {
    setLoadingVehicles(true);

    const { data, error } = await supabase
      .from("vehicles")
      .select("id, name, code, plate_number, vehicle_type, status")
      .order("name", { ascending: true });

    if (error) {
      console.error("Vehicles fetch error:", error);
      alert("Σφάλμα φόρτωσης οχημάτων");
      setLoadingVehicles(false);
      return;
    }

    setVehicles(data || []);

    if (data?.length > 0) {
      setSelectedVehicleId(data[0].id);
    }

    setLoadingVehicles(false);
  }, []);

  const loadRoute = useCallback(async () => {
    if (!selectedVehicleId || !selectedDate) return;

    setLoadingRoute(true);
    setSelectedPoint(null);

    const start = `${selectedDate}T00:00:00.000Z`;
    const end = `${selectedDate}T23:59:59.999Z`;

    const { data, error } = await supabase
      .from("vehicle_positions")
      .select(`
        id,
        vehicle_id,
        latitude,
        longitude,
        altitude_m,
        speed_kmh,
        heading,
        accuracy_m,
        source,
        recorded_at
      `)
      .eq("vehicle_id", selectedVehicleId)
      .gte("recorded_at", start)
      .lte("recorded_at", end)
      .order("recorded_at", { ascending: true });

    if (error) {
      console.error("Route fetch error:", error);
      alert("Σφάλμα φόρτωσης διαδρομής");
      setRoutePoints([]);
      setLoadingRoute(false);
      return;
    }

    setRoutePoints(filterValidPoints(data));
    setLoadingRoute(false);
  }, [selectedDate, selectedVehicleId]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  useEffect(() => {
    if (selectedVehicleId && selectedDate) {
      loadRoute();
    }
  }, [loadRoute, selectedDate, selectedVehicleId]);

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);

  const routeStats = useMemo(
    () => computeRouteStats(routePoints),
    [routePoints]
  );

  if (!GOOGLE_MAPS_API_KEY) {
    return <MissingApiKeyNotice />;
  }

  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
      <div className="p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Ιστορικό Διαδρομής Οχήματος
            </h1>
            <p className="text-slate-600">
              Προβολή ιστορικών GPS στιγμάτων και διαδρομής πάνω στον Google Map.
            </p>
          </div>

          <button
            onClick={loadRoute}
            disabled={!selectedVehicleId || loadingRoute}
            className="bg-emerald-700 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 disabled:opacity-50"
          >
            {loadingRoute ? "Φόρτωση..." : "Ανανέωση διαδρομής"}
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Όχημα</label>

            {loadingVehicles ? (
              <div className="text-slate-500">Φόρτωση οχημάτων...</div>
            ) : (
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
              >
                {vehicles.length === 0 ? (
                  <option value="">Δεν υπάρχουν οχήματα</option>
                ) : (
                  vehicles.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.name}
                      {vehicle.code ? ` — ${vehicle.code}` : ""}
                      {vehicle.plate_number
                        ? ` — ${vehicle.plate_number}`
                        : ""}
                    </option>
                  ))
                )}
              </select>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Ημερομηνία
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div className="bg-slate-50 rounded-xl p-3 text-sm">
            <div className="font-semibold mb-1">Επιλεγμένο όχημα</div>
            <div>{selectedVehicle?.name || "-"}</div>
            <div className="text-slate-500">
              {selectedVehicle?.code || "-"} / {selectedVehicle?.status || "-"}
            </div>
          </div>
        </div>

        <RouteHistoryMap
          routePoints={routePoints}
          routeStats={routeStats}
          selectedPoint={selectedPoint}
          onSelectPoint={setSelectedPoint}
          loadingRoute={loadingRoute}
          mapTitle="Route Map"
          pointInfoTitle="Στίγμα οχήματος"
          emptyMessage="Δεν υπάρχουν στίγματα για αυτή την ημερομηνία."
        />
      </div>
    </APIProvider>
  );
}
