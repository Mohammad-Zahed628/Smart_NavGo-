import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaMapMarkerAlt } from 'react-icons/fa';
import { format } from 'date-fns';
import axios from '../api/axios'; // Changed import
import toast from 'react-hot-toast';

const FindRide = () => {
  const navigate = useNavigate();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    origin: '',
    destination: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    seats: 1
  });

  useEffect(() => {
    fetchRides();
  }, []);

  const fetchRides = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const res = await axios.get('/rides'); // Fixed endpoint
      setRides(res.data);
    } catch (error) {
      console.error('Error fetching rides:', error);
      toast.error('Failed to load rides');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRides();
  };

  const handleRequestRide = (rideId) => {
    navigate(`/ride/${rideId}`);
  };

  const filteredRides = rides.filter(ride => {
    const rideDate = format(new Date(ride.departureTime), 'yyyy-MM-dd');
    if (filters.origin && !ride.origin.address.toLowerCase().includes(filters.origin.toLowerCase())) return false;
    if (filters.destination && !ride.destination.address.toLowerCase().includes(filters.destination.toLowerCase())) return false;
    if (filters.date && rideDate !== filters.date) return false;
    if (filters.seats && (ride.availableSeats - ride.currentOccupancy) < filters.seats) return false;
    return true;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Find a Ride</h1>
      <p className="text-gray-600 mb-8">Browse available rides and commute smarter</p>

      <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
        <form onSubmit={handleSearch} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-700">
                <FaMapMarkerAlt className="inline mr-2 text-red-500" /> From
              </label>
              <input
                type="text"
                name="origin"
                value={filters.origin}
                onChange={handleFilterChange}
                placeholder="Enter starting location"
                className="w-full px-4 py-3 border rounded-lg"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                <FaMapMarkerAlt className="inline mr-2 text-green-500" /> To
              </label>
              <input
                type="text"
                name="destination"
                value={filters.destination}
                onChange={handleFilterChange}
                placeholder="Enter destination"
                className="w-full px-4 py-3 border rounded-lg"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <input
              type="date"
              name="date"
              value={filters.date}
              onChange={handleFilterChange}
              className="px-4 py-3 border rounded-lg"
            />

            <select
              name="seats"
              value={filters.seats}
              onChange={handleFilterChange}
              className="px-4 py-3 border rounded-lg"
            >
              {[1,2,3,4,5,6].map(n => (
                <option key={n} value={n}>{n} seat{n > 1 ? 's' : ''}</option>
              ))}
            </select>

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6 py-3 flex items-center justify-center"
            >
              <FaSearch className="mr-2" /> Search Rides
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        {loading ? (
          <div className="text-center py-10">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading rides...</p>
          </div>
        ) : filteredRides.length === 0 ? (
          <div className="text-center text-gray-600 py-10">
            <p className="text-lg">No rides found matching your criteria</p>
            <p className="text-sm mt-2">Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredRides.map(ride => {
              const availableSeats = ride.availableSeats - ride.currentOccupancy;
              return (
                <div key={ride.id} className="border rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <FaMapMarkerAlt className="text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">
                            {ride.origin.address} → {ride.destination.address}
                          </h3>
                          <p className="text-sm text-gray-600">
                            Driver: {ride.driver?.name} • {ride.driver?.department}
                          </p>
                        </div>
                      </div>
                      
                      <div className="ml-13 mt-2 space-y-1">
                        <p className="text-sm">
                          <span className="font-medium">Departure:</span>{' '}
                          {format(new Date(ride.departureTime), 'MMM d, yyyy • hh:mm a')}
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Seats:</span>{' '}
                          <span className={`font-bold ${availableSeats === 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {availableSeats} available
                          </span>
                          {ride.pricePerSeat > 0 && (
                            <span className="ml-4">
                              <span className="font-medium">Price:</span>{' '}
                              <span className="text-blue-600 font-bold">₹{ride.pricePerSeat}/seat</span>
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 md:mt-0 md:ml-4">
                      <button
                        onClick={() => handleRequestRide(ride.id)}
                        disabled={availableSeats === 0}
                        className={`px-6 py-3 rounded-lg font-medium ${
                          availableSeats === 0 
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {availableSeats === 0 ? 'Full' : 'View Details'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default FindRide;