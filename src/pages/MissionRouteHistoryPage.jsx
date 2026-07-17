import { useCallback, useEffect, useMemo, useState } from "react";
import { APIProvider } from "@vis.gl/react-google-maps";
import { supabase } from "../lib/supabaseClient";
import { GOOGLE_MAPS_API_KEY } from "../config/maps";
import { computeRouteStats, filterValidPoints } from "../utils/geo";
import MissingApiKeyNotice from "../components/MissingApiKeyNotice";
import RouteHistoryMap from "../components/RouteHistoryMap";

export default function MissionRouteHistoryPage() {
  const [missions, setMissions] = useState([]);
  const [selectedMissionId, setSelectedMissionId] = useState("");
  const [mission, setMission] = useState(null);
  const [routePoints, setRoutePoints] = useState([]);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [loadingMissions, setLoadingMissions] = useState(true);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const loadMissions = useCallback(async () => {
    setLoadingMissions(true);

    const { data, error } = await supabase
      .from("missions")
      .select(`
        id,
        title,
        mission_date,
        mission_type,
        status,
        priority,
        assigned_vehicle_id,
        assigned_drone_id,
        actual_start,
        actual_end,
        planned_start,
        planned_end,
        vehicles:assigned_vehicle_id (
          id,
          name,
          code,
          plate_number,
          vehicle_type
        ),
        drones:assigned_drone_id (
          id,
          name,
          code,
          model
        )
      `)
      .order("mission_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Missions fetch error:", error);
      alert("Σφάλμα φόρτωσης αποστολών");
      setLoadingMissions(false);
      return;
    }

    setMissions(data || []);

    if (data?.length > 0) {
      setSelectedMissionId(data[0].id);
    }

    setLoadingMissions(false);
  }, []);

  const loadMissionRoute = useCallback(async (missionId) => {
    setLoadingRoute(true);
    setSelectedPoint(null);

    const selected = missions.find((m) => m.id === missionId);
    setMission(selected || null);

    const { data, error } = await supabase
      .from("vehicle_positions")
      .select(`
        id,
        mission_id,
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
      .eq("mission_id", missionId)
      .order("recorded_at", { ascending: true });

    if (error) {
      console.error("Mission route fetch error:", error);
      alert("Σφάλμα φόρτωσης διαδρομής αποστολής");
      setRoutePoints([]);
      setLoadingRoute(false);
      return;
    }

    setRoutePoints(filterValidPoints(data));
    setLoadingRoute(false);
  }, [missions]);

  useEffect(() => {
    loadMissions();
  }, [loadMissions]);

  useEffect(() => {
    if (selectedMissionId) {
      loadMissionRoute(selectedMissionId);
    }
  }, [loadMissionRoute, selectedMissionId]);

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
              Route History ανά Αποστολή
            </h1>
            <p className="text-slate-600">
              Διαδρομή οχήματος για συγκεκριμένη αποστολή.
            </p>
          </div>

          <button
            onClick={() => loadMissionRoute(selectedMissionId)}
            disabled={!selectedMissionId || loadingRoute}
            className="bg-emerald-700 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 disabled:opacity-50"
          >
            {loadingRoute ? "Φόρτωση..." : "Ανανέωση"}
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">
              Επιλογή αποστολής
            </label>

            {loadingMissions ? (
              <div className="text-slate-500">Φόρτωση αποστολών...</div>
            ) : (
              <select
                value={selectedMissionId}
                onChange={(e) => setSelectedMissionId(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
              >
                {missions.length === 0 ? (
                  <option value="">Δεν υπάρχουν αποστολές</option>
                ) : (
                  missions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.mission_date} — {m.title} — {m.status}
                      {m.vehicles?.name ? ` — ${m.vehicles.name}` : ""}
                    </option>
                  ))
                )}
              </select>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-3 text-sm">
            <div className="font-semibold mb-1">Στοιχεία αποστολής</div>
            <div>{mission?.title || "-"}</div>
            <div className="text-slate-500">
              {mission?.mission_date || "-"} / {mission?.status || "-"}
            </div>
            <div className="text-slate-500">
              Όχημα: {mission?.vehicles?.name || "-"}
            </div>
          </div>
        </div>

        <RouteHistoryMap
          routePoints={routePoints}
          routeStats={routeStats}
          selectedPoint={selectedPoint}
          onSelectPoint={setSelectedPoint}
          loadingRoute={loadingRoute}
          mapTitle="Χάρτης διαδρομής"
          pointInfoTitle="Στίγμα αποστολής"
          emptyMessage="Δεν υπάρχουν στίγματα για αυτή την αποστολή."
        />
      </div>
    </APIProvider>
  );
}
