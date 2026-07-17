import { useEffect } from "react";
import { useMap } from "@vis.gl/react-google-maps";

export default function RoutePolyline({ path }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !window.google || path.length < 2) return;

    const polyline = new window.google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: "#2563eb",
      strokeOpacity: 1,
      strokeWeight: 5,
    });

    polyline.setMap(map);

    const bounds = new window.google.maps.LatLngBounds();

    path.forEach((point) => {
      bounds.extend(point);
    });

    map.fitBounds(bounds);

    return () => {
      polyline.setMap(null);
    };
  }, [map, path]);

  return null;
}
