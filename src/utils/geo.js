export function haversineMeters(lat1, lon1, lat2, lon2) {
  const earthRadiusMeters = 6371000;

  const toRad = (value) => (value * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusMeters * c;
}

export function hasValidCoordinates(point) {
  return (
    point.latitude !== null &&
    point.longitude !== null &&
    !Number.isNaN(Number(point.latitude)) &&
    !Number.isNaN(Number(point.longitude))
  );
}

export function filterValidPoints(points) {
  return (points || []).filter(hasValidCoordinates);
}

export function toLatLngPath(points) {
  return (points || []).map((p) => ({
    lat: Number(p.latitude),
    lng: Number(p.longitude),
  }));
}

export function computeRouteStats(routePoints) {
  if (!routePoints || routePoints.length === 0) {
    return {
      points: 0,
      distanceKm: 0,
      maxSpeed: null,
      avgSpeed: null,
      startTime: null,
      endTime: null,
    };
  }

  let distanceMeters = 0;

  for (let i = 1; i < routePoints.length; i += 1) {
    distanceMeters += haversineMeters(
      Number(routePoints[i - 1].latitude),
      Number(routePoints[i - 1].longitude),
      Number(routePoints[i].latitude),
      Number(routePoints[i].longitude)
    );
  }

  const speeds = routePoints
    .map((p) => p.speed_kmh)
    .filter((speed) => speed !== null && !Number.isNaN(Number(speed)))
    .map(Number);

  const maxSpeed = speeds.length > 0 ? Math.max(...speeds) : null;

  const avgSpeed =
    speeds.length > 0
      ? speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length
      : null;

  return {
    points: routePoints.length,
    distanceKm: distanceMeters / 1000,
    maxSpeed,
    avgSpeed,
    startTime: routePoints[0]?.recorded_at || null,
    endTime: routePoints[routePoints.length - 1]?.recorded_at || null,
  };
}
