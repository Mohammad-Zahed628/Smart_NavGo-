import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const RouteMap = ({ origin, destination }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    if (!mapRef.current || !origin?.coordinates || !destination?.coordinates) return;

    // Initialize map
    mapInstance.current = L.map(mapRef.current);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(mapInstance.current);

    // Add origin marker
    const originMarker = L.marker([origin.coordinates.lat, origin.coordinates.lng])
      .addTo(mapInstance.current)
      .bindPopup(`<b>Origin:</b> ${origin.address}`)
      .openPopup();

    // Add destination marker
    const destMarker = L.marker([destination.coordinates.lat, destination.coordinates.lng])
      .addTo(mapInstance.current)
      .bindPopup(`<b>Destination:</b> ${destination.address}`)
      .openPopup();

    // Create polyline between points
    const polyline = L.polyline([
      [origin.coordinates.lat, origin.coordinates.lng],
      [destination.coordinates.lat, destination.coordinates.lng]
    ], { color: 'blue', weight: 3 }).addTo(mapInstance.current);

    // Fit bounds to show both markers
    const bounds = L.latLngBounds(
      [origin.coordinates.lat, origin.coordinates.lng],
      [destination.coordinates.lat, destination.coordinates.lng]
    );
    mapInstance.current.fitBounds(bounds, { padding: [50, 50] });

    // Cleanup
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
      }
    };
  }, [origin, destination]);

  if (!origin?.coordinates || !destination?.coordinates) {
    return (
      <div className="text-center py-8 text-gray-600">
        No route information available
      </div>
    );
  }

  return (
    <div className="w-full h-64 md:h-80">
      <div ref={mapRef} className="w-full h-full rounded-lg border" />
    </div>
  );
};

export default RouteMap;