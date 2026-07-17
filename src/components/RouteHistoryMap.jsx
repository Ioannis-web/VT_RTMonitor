import { useMemo } from "react";
import { Map, Marker, InfoWindow } from "@vis.gl/react-google-maps";
import { DEFAULT_CENTER } from "../config/maps";
import { toLatLngPath } from "../utils/geo";
import { formatDateTime } from "../utils/date";
import StatCard from "./StatCard";
import RoutePolyline from "./RoutePolyline";

export default function RouteHistoryMap({
  routePoints,
  routeStats,
  selectedPoint,
  onSelectPoint,
  loadingRoute,
  mapTitle,
  pointInfoTitle,
  emptyMessage,
}) {
  const path = useMemo(() => toLatLngPath(routePoints), [routePoints]);

  const mapCenter = path.length > 0 ? path[0] : DEFAULT_CENTER;
  const startPoint = routePoints[0] || null;
  const endPoint = routePoints[routePoints.length - 1] || null;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <StatCard label="Στίγματα" value={routeStats.points} />
        <StatCard
          label="Απόσταση"
          value={`${routeStats.distanceKm.toFixed(2)} km`}
        />
        <StatCard
          label="Μέγ. ταχύτητα"
          value={
            routeStats.maxSpeed == null
              ? "-"
              : `${routeStats.maxSpeed.toFixed(1)} km/h`
          }
        />
        <StatCard
          label="Μέση ταχύτητα"
          value={
            routeStats.avgSpeed == null
              ? "-"
              : `${routeStats.avgSpeed.toFixed(1)} km/h`
          }
        />
        <StatCard
          label="Πηγή"
          value={routePoints[routePoints.length - 1]?.source || "-"}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 bg-white rounded-2xl shadow overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <div className="font-semibold">
              {mapTitle} — {routePoints.length} σημεία
            </div>
            <div className="text-sm text-slate-500">
              {routeStats.startTime
                ? `${formatDateTime(routeStats.startTime)} → ${formatDateTime(
                    routeStats.endTime
                  )}`
                : "Χωρίς διαδρομή"}
            </div>
          </div>

          <div style={{ width: "100%", height: "650px" }}>
            <Map
              defaultCenter={mapCenter}
              defaultZoom={14}
              mapTypeId="hybrid"
              gestureHandling="greedy"
              disableDefaultUI={false}
              style={{ width: "100%", height: "100%" }}
            >
              <RoutePolyline path={path} />

              {startPoint && (
                <Marker
                  position={{
                    lat: Number(startPoint.latitude),
                    lng: Number(startPoint.longitude),
                  }}
                  onClick={() => onSelectPoint(startPoint)}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 border-2 border-emerald-700 shadow flex items-center justify-center text-lg cursor-pointer">
                    🟢
                  </div>
                </Marker>
              )}

              {endPoint && (
                <Marker
                  position={{
                    lat: Number(endPoint.latitude),
                    lng: Number(endPoint.longitude),
                  }}
                  onClick={() => onSelectPoint(endPoint)}
                >
                  <div className="w-10 h-10 rounded-full bg-red-100 border-2 border-red-700 shadow flex items-center justify-center text-lg cursor-pointer">
                    🔴
                  </div>
                </Marker>
              )}

              {routePoints.map((point, index) => {
                const isStart = index === 0;
                const isEnd = index === routePoints.length - 1;

                if (isStart || isEnd) return null;

                return (
                  <Marker
                    key={point.id}
                    position={{
                      lat: Number(point.latitude),
                      lng: Number(point.longitude),
                    }}
                    onClick={() => onSelectPoint(point)}
                  >
                    <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow cursor-pointer" />
                  </Marker>
                );
              })}

              {selectedPoint && (
                <InfoWindow
                  position={{
                    lat: Number(selectedPoint.latitude),
                    lng: Number(selectedPoint.longitude),
                  }}
                  onCloseClick={() => onSelectPoint(null)}
                >
                  <div className="text-sm space-y-1 min-w-[220px]">
                    <div className="font-bold">{pointInfoTitle}</div>

                    <div>
                      <b>Ώρα:</b> {formatDateTime(selectedPoint.recorded_at)}
                    </div>

                    <div>
                      <b>Ταχύτητα:</b>{" "}
                      {selectedPoint.speed_kmh == null
                        ? "-"
                        : `${selectedPoint.speed_kmh} km/h`}
                    </div>

                    <div>
                      <b>Heading:</b> {selectedPoint.heading ?? "-"}
                    </div>

                    <div>
                      <b>Accuracy:</b>{" "}
                      {selectedPoint.accuracy_m == null
                        ? "-"
                        : `${Math.round(selectedPoint.accuracy_m)} m`}
                    </div>

                    <div>
                      <b>Πηγή:</b> {selectedPoint.source || "-"}
                    </div>

                    <div className="text-xs text-slate-500 pt-1">
                      Lat: {selectedPoint.latitude} / Lng:{" "}
                      {selectedPoint.longitude}
                    </div>
                  </div>
                </InfoWindow>
              )}
            </Map>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="p-4 border-b font-semibold">Στίγματα</div>

          {loadingRoute ? (
            <div className="p-4 text-slate-500">Φόρτωση...</div>
          ) : routePoints.length === 0 ? (
            <div className="p-4 text-slate-500">{emptyMessage}</div>
          ) : (
            <div className="divide-y max-h-[650px] overflow-y-auto">
              {routePoints.map((point, index) => (
                <button
                  key={point.id}
                  onClick={() => onSelectPoint(point)}
                  className="w-full text-left p-4 hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold">
                      #{index + 1}{" "}
                      {index === 0
                        ? "Αρχή"
                        : index === routePoints.length - 1
                        ? "Τέλος"
                        : "Στίγμα"}
                    </div>

                    <span className="text-xs bg-slate-100 rounded-full px-2 py-1">
                      {point.source || "-"}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 mt-2">
                    {formatDateTime(point.recorded_at)}
                  </div>

                  <div className="text-xs text-slate-600">
                    {Number(point.latitude).toFixed(5)},{" "}
                    {Number(point.longitude).toFixed(5)}
                  </div>

                  <div className="text-xs text-slate-600">
                    Speed:{" "}
                    {point.speed_kmh == null ? "-" : `${point.speed_kmh} km/h`}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
