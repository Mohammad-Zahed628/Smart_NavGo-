import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaCar,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaUsers,
  FaMoneyBill,
  FaMap,
} from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import OSMMap from '../components/OSMMap';
import RouteMap from '../components/RouteMap';

const OfferRide = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showOriginMap, setShowOriginMap] = useState(false);
  const [showDestMap, setShowDestMap] = useState(false);

  const [locations, setLocations] = useState({
    origin: null,
    destination: null,
  });

  const [formData, setFormData] = useState({
    origin: { address: '', coordinates: null },
    destination: { address: '', coordinates: null },
    departureTime: format(new Date(Date.now() + 3600000), "yyyy-MM-dd'T'HH:mm"),
    availableSeats: 3,
    pricePerSeat: 20,
  });

  const handleOriginSelect = (location) => {
    setLocations(prev => ({ ...prev, origin: location }));
    setFormData(prev => ({
      ...prev,
      origin: {
        address: location.address,
        coordinates: {
          lat: location.lat,
          lng: location.lng,
        },
      },
    }));
    setShowOriginMap(false);
  };

  const handleDestinationSelect = (location) => {
    setLocations(prev => ({ ...prev, destination: location }));
    setFormData(prev => ({
      ...prev,
      destination: {
        address: location.address,
        coordinates: {
          lat: location.lat,
          lng: location.lng,
        },
      },
    }));
    setShowDestMap(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Please login again');
        return;
      }

      await axios.post(
        'http://localhost:5000/api/rides',
        formData,
        {
          headers: {
            'x-auth-token': token,
          },
        }
      );

      toast.success('Ride posted successfully');
      navigate('/find-ride');
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to post ride');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-6">Offer a Ride</h1>

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* ORIGIN */}
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="font-bold mb-4">
              <FaMapMarkerAlt className="inline mr-2 text-red-500" />
              Starting Point
            </h3>

            {showOriginMap ? (
              <>
                <OSMMap onLocationSelect={handleOriginSelect} />
                <button type="button" onClick={() => setShowOriginMap(false)} className="mt-4 text-sm">
                  ← Back
                </button>
              </>
            ) : (
              <>
                <input
                  value={formData.origin.address}
                  className="w-full px-4 py-3 border rounded-lg"
                  placeholder="Enter starting location"
                  readOnly
                />
                <button type="button" onClick={() => setShowOriginMap(true)} className="mt-3 text-blue-600 flex items-center">
                  <FaMap className="mr-2" /> Select on map
                </button>
              </>
            )}
          </div>

          {/* DESTINATION */}
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="font-bold mb-4">
              <FaMapMarkerAlt className="inline mr-2 text-green-500" />
              Destination
            </h3>

            {showDestMap ? (
              <>
                <OSMMap onLocationSelect={handleDestinationSelect} />
                <button type="button" onClick={() => setShowDestMap(false)} className="mt-4 text-sm">
                  ← Back
                </button>
              </>
            ) : (
              <>
                <input
                  value={formData.destination.address}
                  className="w-full px-4 py-3 border rounded-lg"
                  placeholder="Enter destination"
                  readOnly
                />
                <button type="button" onClick={() => setShowDestMap(true)} className="mt-3 text-blue-600 flex items-center">
                  <FaMap className="mr-2" /> Select on map
                </button>
              </>
            )}
          </div>

          {/* ROUTE PREVIEW */}
          {locations.origin && locations.destination && (
            <div className="bg-white rounded-xl shadow p-6">
              <RouteMap
                origin={formData.origin}
                destination={formData.destination}
              />
            </div>
          )}

          {/* DETAILS */}
          <div className="bg-white rounded-xl shadow p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <input
              type="datetime-local"
              value={formData.departureTime}
              onChange={e => setFormData(prev => ({ ...prev, departureTime: e.target.value }))}
              className="px-4 py-3 border rounded-lg"
              required
            />

            <select
              value={formData.availableSeats}
              onChange={e => setFormData(prev => ({ ...prev, availableSeats: Number(e.target.value) }))}
              className="px-4 py-3 border rounded-lg"
            >
              {[1,2,3,4,5,6].map(n => <option key={n}>{n}</option>)}
            </select>

            <input
              type="number"
              value={formData.pricePerSeat}
              onChange={e => setFormData(prev => ({ ...prev, pricePerSeat: Number(e.target.value) }))}
              className="px-4 py-3 border rounded-lg"
            />

            <button type="submit" disabled={loading} className="gradient-bg text-white rounded-lg py-3">
              {loading ? 'Posting...' : 'Post Ride'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default OfferRide;