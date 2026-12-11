import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaMapMarkerAlt, FaCalendarAlt, FaClock, FaUsers } from 'react-icons/fa';
import { format } from 'date-fns';
import axios from '../api/axios'; // Changed import
import toast from 'react-hot-toast';
import RouteMap from '../components/RouteMap';

const RideDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [pickupAddress, setPickupAddress] = useState('');

  useEffect(() => {
    fetchRideDetails();
  }, [id]);

  const fetchRideDetails = async () => {
    try {
      const res = await axios.get(`/rides/${id}`);
      setRide(res.data);
    } catch (error) {
      console.error('Error fetching ride details:', error);
      toast.error('Failed to load ride details');
      navigate('/find-ride');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestJoin = async () => {
    if (!pickupAddress) {
      toast.error('Please enter your pickup location');
      return;
    }

    setRequesting(true);
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      
      const response = await axios.post('/rides/request-join', {
        rideId: id,
        passengerId: user.id,
        pickupAddress: pickupAddress
      });

      toast.success(response.data.message || 'Ride request sent!');
      setShowRequestModal(false);
      fetchRideDetails(); // Refresh to show request status
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send request');
    } finally {
      setRequesting(false);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      await axios.put(`/rides/request/${requestId}`, { action: 'accept' });
      toast.success('Request accepted');
      fetchRideDetails();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await axios.put(`/rides/request/${requestId}`, { action: 'reject' });
      toast.success('Request rejected');
      fetchRideDetails();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject request');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-gray-800">Ride not found</h2>
        <button 
          onClick={() => navigate('/find-ride')}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg"
        >
          Back to Rides
        </button>
      </div>
    );
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isDriver = user.id === ride.driverId;
  const hasRequested = ride.requests?.some(req => req.passengerId === user.id);
  const isAccepted = ride.acceptedPassengers?.includes(user.id);
  const availableSeats = ride.availableSeats - ride.currentOccupancy;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <button
        onClick={() => navigate('/find-ride')}
        className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
      >
        <FaArrowLeft className="mr-2" /> Back to Rides
      </button>

      {/* Ride Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl text-white p-8 mb-8">
        <h1 className="text-3xl font-bold mb-4">Ride Details</h1>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="flex items-center">
            <FaCalendarAlt className="mr-3 text-xl" />
            <div>
              <p className="text-sm opacity-90">Date</p>
              <p className="font-semibold">{format(new Date(ride.departureTime), 'EEEE, MMMM d, yyyy')}</p>
            </div>
          </div>
          <div className="flex items-center">
            <FaClock className="mr-3 text-xl" />
            <div>
              <p className="text-sm opacity-90">Time</p>
              <p className="font-semibold">{format(new Date(ride.departureTime), 'hh:mm a')}</p>
            </div>
          </div>
          <div className="flex items-center">
            <FaUsers className="mr-3 text-xl" />
            <div>
              <p className="text-sm opacity-90">Seats</p>
              <p className="font-semibold">{availableSeats} of {ride.availableSeats} available</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left Column - Route Info */}
        <div className="md:col-span-2 space-y-8">
          {/* Route Details */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Route Information</h2>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="mr-4 mt-1">
                  <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                    <FaMapMarkerAlt className="text-white" />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Origin</p>
                  <p className="font-semibold">{ride.origin.address}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="mr-4 mt-1">
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                    <FaMapMarkerAlt className="text-white" />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Destination</p>
                  <p className="font-semibold">{ride.destination.address}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Route Map */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Route Map</h2>
            <RouteMap
              origin={ride.origin}
              destination={ride.destination}
            />
          </div>

          {/* Driver Info */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Driver Information</h2>
            <div className="flex items-center">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                <span className="text-2xl font-bold text-blue-600">
                  {ride.driver?.name?.charAt(0) || 'D'}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-lg">{ride.driver?.name}</h3>
                <p className="text-gray-600">{ride.driver?.role} • {ride.driver?.department}</p>
                <p className="text-sm text-gray-500 mt-1">Contact: {ride.driver?.phone}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Actions */}
        <div className="space-y-8">
          {/* Ride Summary */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Ride Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Seats Available</span>
                <span className="font-bold">{availableSeats}</span>
              </div>
              {ride.pricePerSeat > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Price per Seat</span>
                  <span className="font-bold text-blue-600">₹{ride.pricePerSeat}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className={`font-bold ${ride.status === 'active' ? 'text-green-600' : 'text-gray-600'}`}>
                  {ride.status.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {!isDriver && ride.status === 'active' && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4">Join This Ride</h2>
              {hasRequested ? (
                <div className="text-center py-4">
                  <p className="text-green-600 font-semibold mb-2">✓ Request Sent</p>
                  <p className="text-sm text-gray-600">Waiting for driver approval</p>
                </div>
              ) : isAccepted ? (
                <div className="text-center py-4">
                  <p className="text-green-600 font-semibold mb-2">✓ You're In!</p>
                  <p className="text-sm text-gray-600">You've been accepted for this ride</p>
                </div>
              ) : (
                <button
                  onClick={() => setShowRequestModal(true)}
                  disabled={availableSeats === 0}
                  className={`w-full py-3 rounded-lg font-medium ${
                    availableSeats === 0
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {availableSeats === 0 ? 'No Seats Available' : 'Request to Join'}
                </button>
              )}
            </div>
          )}

          {/* Driver Controls - Request Management */}
          {isDriver && ride.requests && ride.requests.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4">Pending Requests</h2>
              <div className="space-y-4">
                {ride.requests
                  .filter(req => req.status === 'requested')
                  .map(req => (
                    <div key={req.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold">{req.passenger?.name}</h4>
                          <p className="text-sm text-gray-600">{req.passenger?.department}</p>
                          <p className="text-sm mt-1">Pickup: {req.pickupAddress}</p>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleAcceptRequest(req.id)}
                            className="px-3 py-1 bg-green-600 text-white rounded text-sm"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleRejectRequest(req.id)}
                            className="px-3 py-1 bg-red-600 text-white rounded text-sm"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="bg-blue-600 text-white p-6 rounded-t-2xl">
              <h2 className="text-xl font-bold">Request to Join Ride</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Pickup Location
                </label>
                <input
                  type="text"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  placeholder="Enter your pickup address"
                  className="w-full px-4 py-3 border rounded-lg"
                />
                <p className="text-sm text-gray-500 mt-1">
                  This helps the driver know where to pick you up
                </p>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setShowRequestModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRequestJoin}
                  disabled={requesting || !pickupAddress}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {requesting ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RideDetails;