import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';

const OSMMap = ({ onLocationSelect, initialLocation = null }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map
    mapInstance.current = L.map(mapRef.current).setView([17.448, 78.391], 13);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(mapInstance.current);

    // Add click handler
    mapInstance.current.on('click', async (e) => {
      const { lat, lng } = e.latlng;
      
      try {
        // Get address from coordinates (reverse geocoding)
        const response = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
        );
        
        const address = response.data.display_name || `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        
        // Update marker
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          markerRef.current.bindPopup(address).openPopup();
        } else {
          markerRef.current = L.marker([lat, lng])
            .addTo(mapInstance.current)
            .bindPopup(address)
            .openPopup();
        }

        // Pass location to parent
        onLocationSelect({
          lat,
          lng,
          address
        });
      } catch (error) {
        console.error('Reverse geocoding failed:', error);
        // Still pass coordinates even if address lookup fails
        const address = `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          markerRef.current.bindPopup(address).openPopup();
        } else {
          markerRef.current = L.marker([lat, lng])
            .addTo(mapInstance.current)
            .bindPopup(address)
            .openPopup();
        }

        onLocationSelect({
          lat,
          lng,
          address
        });
      }
    });

    // Set initial location if provided
    if (initialLocation) {
      mapInstance.current.setView([initialLocation.lat, initialLocation.lng], 15);
      markerRef.current = L.marker([initialLocation.lat, initialLocation.lng])
        .addTo(mapInstance.current)
        .bindPopup(initialLocation.address)
        .openPopup();
    }

    // Cleanup
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
      }
    };
  }, [onLocationSelect, initialLocation]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`
      );

      if (response.data.length > 0) {
        const result = response.data[0];
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);
        const address = result.display_name;

        // Center map on result
        mapInstance.current.setView([lat, lng], 15);

        // Update marker
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          markerRef.current.bindPopup(address).openPopup();
        } else {
          markerRef.current = L.marker([lat, lng])
            .addTo(mapInstance.current)
            .bindPopup(address)
            .openPopup();
        }

        // Pass location to parent
        onLocationSelect({
          lat,
          lng,
          address
        });

        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  return (
    <div className="w-full h-96">
      <div className="mb-4 flex">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search for a location..."
          className="flex-grow px-4 py-2 border rounded-l-lg"
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-4 py-2 rounded-r-lg"
        >
          Search
        </button>
      </div>
      
      <div 
        ref={mapRef} 
        className="w-full h-full rounded-lg border"
        style={{ minHeight: '300px' }}
      />
    </div>
  );
};

export default OSMMap;