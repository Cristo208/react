function enRadians(degres) {
  return degres * Math.PI / 180;
}

// Haversine : les coordonnées sont en degrés et le rayon terrestre en mètres.
export function distanceMetres(depart, arrivee) {
  const latitude1 = enRadians(depart.latitude);
  const latitude2 = enRadians(arrivee.latitude);
  const deltaLatitude = latitude2 - latitude1;
  const deltaLongitude = enRadians(arrivee.longitude - depart.longitude);

  const a = Math.sin(deltaLatitude / 2) ** 2
    + Math.cos(latitude1) * Math.cos(latitude2) * Math.sin(deltaLongitude / 2) ** 2;
  const angle = 2 * Math.asin(Math.min(1, Math.sqrt(a)));
  return 6371000 * angle;
}
