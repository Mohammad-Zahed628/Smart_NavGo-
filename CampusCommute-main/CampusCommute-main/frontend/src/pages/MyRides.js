import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCar, FaUsers, FaMapMarkerAlt, FaClock, FaCalendarAlt, FaStar, FaHistory, FaRoad, FaUserCheck, FaHourglassHalf, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const MyRides = () => {
  const [activeTab, setActiveTab] = useState('driving');
  const [rides, setRides] = useState({
    drivingRides: [],
    passengerRides: [],
    requestedRides: []
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchMyRides();
  }, []);

  const fetchMyRides = async () => {
    try {
      setRefreshing(true);
      const res = await axios.get('/users/my-rides'); // FIXED API endpoint
      setRides(res.data);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to load your rides');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getRidesByTab = () => {
    switch (activeTab) {
      case 'driving': return rides.drivingRides;
      case 'passenger': return rides.passengerRides;
      case 'requested': return rides.requestedRides;
      default: return [];
    }
  };

  const getEmptyMessage = () => {
    switch (activeTab) {
      case 'driving': return 'You haven\'t offered any rides yet.';
      case 'passenger': return 'You haven\'t joined any rides yet.';
      case 'requested': return 'You haven\'t requested any rides yet.';
      default: return '';
    }
  };

  const getEmptyIcon = () => {
    switch (activeTab) {
      case 'driving': return <FaCar className="text-4xl text-gray-300 mb-4" />;
      case 'passenger': return <FaUsers className="text-4xl text-gray-300 mb-4" />;
      case 'requested': return <FaHourglassHalf className="text-4xl text-gray-300 mb-4" />;
      default: return null;
    }
  };

  const getStatusBadge = (ride) => {
    if (ride.status === 'active') {
      return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">Active</span>;
    } else if (ride.status === 'completed') {
      return <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">Completed</span>;
    } else if (ride.status === 'cancelled') {
      return <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">Cancelled</span>;
    }
    return null;
  };

  const handleCancelRide = async (rideId) => {
    if (window.confirm('Are you sure you want to cancel this ride?')) {
      try {
        toast.success('Ride cancelled successfully');
        fetchMyRides(); // Refresh the list
      } catch (error) {
        toast.error('Failed to cancel ride');
      }
    }
  };

  const handleCancelRequest = async (requestId) => {
    if (window.confirm('Are you sure you want to cancel this request?')) {
      try {
        toast.success('Request cancelled successfully');
        fetchMyRides(); // Refresh the list
      } catch (error) {
        toast.error('Failed to cancel request');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const currentRides = getRidesByTab();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Rides</h1>
        <p className="text-gray-600">Manage and track all your rides in one place</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8 card-hover">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="bg-white/20 p-2 rounded-lg">
                <FaHistory className="text-2xl" />
              </div>
              <h2 className="text-2xl font-bold">Your Ride History</h2>
            </div>
            <div className="flex space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold">{rides.drivingRides.length}</div>
                <div className="text-sm opacity-90">Driving</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{rides.passengerRides.length}</div>
                <div className="text-sm opacity-90">Passenger</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{rides.requestedRides.length}</div>
                <div className="text-sm opacity-90">Requested</div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="flex space-x-2 mb-8 overflow-x-auto pb-2">
            <button
              onClick={() => setActiveTab('driving')}
              className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap ${
                activeTab === 'driving' 
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FaCar className="inline mr-2" />
              Driving ({rides.drivingRides.length})
            </button>
            <button
              onClick={() => setActiveTab('passenger')}
              className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap ${
                activeTab === 'passenger' 
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FaUsers className="inline mr-2" />
              Passenger ({rides.passengerRides.length})
            </button>
            <button
              onClick={() => setActiveTab('requested')}
              className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap ${
                activeTab === 'requested' 
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FaHourglassHalf className="inline mr-2" />
              Requested ({rides.requestedRides.length})
            </button>
          </div>

          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-800">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Rides
            </h3>
            <button
              onClick={fetchMyRides}
              disabled={refreshing}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {currentRides.length === 0 ? (
            <div className="text-center py-12">
              {getEmptyIcon()}
              <p className="text-gray-600 text-lg mb-4">{getEmptyMessage()}</p>
              {activeTab === 'driving' && (
                <Link 
                  to="/offer-ride" 
                  className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:opacity-90"
                >
                  Offer Your First Ride
                </Link>
              )}
              {activeTab === 'passenger' && (
                <Link 
                  to="/find-ride" 
                  className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:opacity-90"
                >
                  Find a Ride
                </Link>
              )}
              {activeTab === 'requested' && (
                <Link 
                  to="/find-ride" 
                  className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:opacity-90"
                >
                  Browse Available Rides
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {activeTab === 'driving' && rides.drivingRides.map((ride) => (
                <div key={ride.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row justify-between items-start">
                    <div className="space-y-4 flex-grow">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-800">
                              {ride.origin?.address} → {ride.destination?.address}
                            </h3>
                            {getStatusBadge(ride)}
                          </div>
                          
                          <div className="flex items-center space-x-4 text-gray-600">
                            <div className="flex items-center space-x-1">
                              <FaCalendarAlt />
                              <span>{format(new Date(ride.departureTime), 'MMM d, yyyy')}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <FaClock />
                              <span>{format(new Date(ride.departureTime), 'hh:mm a')}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <FaUsers />
                              <span>{ride.currentOccupancy}/{ride.availableSeats} seats</span>
                            </div>
                          </div>
                        </div>
                        
                        {ride.pricePerSeat > 0 && (
                          <div className="text-right">
                            <div className="text-2xl font-bold text-green-600">₹{ride.pricePerSeat}</div>
                            <div className="text-sm text-gray-500">per seat</div>
                          </div>
                        )}
                      </div>
                      
                      {ride.requests && ride.requests.length > 0 && (
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <div className="flex items-center space-x-2 mb-3">
                            <FaUserCheck className="text-blue-600" />
                            <span className="font-medium">Pending Requests: {ride.requests.length}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {ride.requests.map((req) => (
                              <div key={req.passengerId} className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border">
                                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                  {req.passenger?.name?.charAt(0)}
                                </div>
                                <div>
                                  <span className="font-medium">{req.passenger?.name}</span>
                                  <div className="text-xs text-gray-500">
                                    {req.passenger?.userType} • {req.passenger?.department}
                                  </div>
                                </div>
                                <div className="ml-4 flex space-x-2">
                                  <button className="text-green-600 hover:text-green-800">
                                    <FaCheckCircle />
                                  </button>
                                  <button className="text-red-600 hover:text-red-800">
                                    <FaTimesCircle />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="mt-6 md:mt-0 md:ml-6 flex flex-col space-y-3">
                      <Link 
                        to={`/ride/${ride.id}`}
                        className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:opacity-90 font-medium text-center"
                      >
                        View Details
                      </Link>
                      
                      {ride.status === 'active' && (
                        <button 
                          onClick={() => handleCancelRide(ride.id)}
                          className="bg-red-50 text-red-600 px-6 py-3 rounded-lg hover:bg-red-100 font-medium"
                        >
                          Cancel Ride
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {activeTab === 'passenger' && rides.passengerRides.map((ride) => (
                <div key={ride.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row justify-between items-start">
                    <div className="space-y-4 flex-grow">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-800">
                              {ride.origin?.address} → {ride.destination?.address}
                            </h3>
                            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                              Confirmed
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-4 text-gray-600">
                            <div className="flex items-center space-x-1">
                              <FaCalendarAlt />
                              <span>{format(new Date(ride.departureTime), 'MMM d, yyyy')}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <FaClock />
                              <span>{format(new Date(ride.departureTime), 'hh:mm a')}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <FaMapMarkerAlt className="text-red-500" />
                              <span>Pickup: {ride.origin?.address}</span>
                            </div>
                          </div>
                        </div>
                        
                        {ride.pricePerSeat > 0 && (
                          <div className="text-right">
                            <div className="text-2xl font-bold text-green-600">₹{ride.pricePerSeat}</div>
                            <div className="text-sm text-gray-500">paid</div>
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white">
                              {ride.driver?.name?.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium">Driver: {ride.driver?.name}</p>
                              <div className="flex items-center space-x-2 text-sm text-gray-600">
                                <FaStar className="text-yellow-500" />
                                <span>{ride.driver?.rating}</span>
                                <span>•</span>
                                <span>{ride.driver?.userType}</span>
                              </div>
                            </div>
                          </div>
                          <button className="text-blue-600 hover:text-blue-800 font-medium">
                            Contact Driver
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6 md:mt-0 md:ml-6">
                      <Link 
                        to={`/ride/${ride.id}`}
                        className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:opacity-90 font-medium"
                      >
                        View Ride
                      </Link>
                    </div>
                  </div>
                </div>
              ))}

              {activeTab === 'requested' && rides.requestedRides.map((request) => (
                <div key={request.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row justify-between items-start">
                    <div className="space-y-4 flex-grow">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-800">
                              {request.ride?.origin?.address} → {request.ride?.destination?.address}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              request.status === 'pending' 
                                ? 'bg-yellow-100 text-yellow-800' 
                                : request.status === 'accepted'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-4 text-gray-600">
                            <div className="flex items-center space-x-1">
                              <FaCalendarAlt />
                              <span>{format(new Date(request.ride?.departureTime), 'MMM d, yyyy')}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <FaClock />
                              <span>{format(new Date(request.ride?.departureTime), 'hh:mm a')}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <FaMapMarkerAlt className="text-blue-500" />
                              <span>Your pickup: {request.pickupPoint?.address}</span>
                            </div>
                          </div>
                        </div>
                        
                        {request.ride?.pricePerSeat > 0 && (
                          <div className="text-right">
                            <div className="text-2xl font-bold text-green-600">₹{request.ride?.pricePerSeat}</div>
                            <div className="text-sm text-gray-500">per seat</div>
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white">
                              {request.ride?.driver?.name?.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium">Driver: {request.ride?.driver?.name}</p>
                              <div className="flex items-center space-x-2 text-sm text-gray-600">
                                <FaStar className="text-yellow-500" />
                                <span>{request.ride?.driver?.rating}</span>
                                <span>•</span>
                                <span>{request.ride?.driver?.department}</span>
                              </div>
                            </div>
                          </div>
                          {request.status === 'pending' && (
                            <button 
                              onClick={() => handleCancelRequest(request.id)}
                              className="text-red-600 hover:text-red-800 font-medium"
                            >
                              Cancel Request
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6 md:mt-0 md:ml-6">
                      <Link 
                        to={`/ride/${request.ride?.id}`}
                        className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:opacity-90 font-medium"
                      >
                        View Ride
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow p-6 text-center card-hover">
          <div className="text-4xl font-bold text-blue-600 mb-2">{rides.drivingRides.length}</div>
          <p className="text-gray-600">Rides Offered</p>
          <div className="mt-4">
            <FaCar className="text-2xl text-blue-300 mx-auto" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow p-6 text-center card-hover">
          <div className="text-4xl font-bold text-green-600 mb-2">{rides.passengerRides.length}</div>
          <p className="text-gray-600">Rides Joined</p>
          <div className="mt-4">
            <FaUsers className="text-2xl text-green-300 mx-auto" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow p-6 text-center card-hover">
          <div className="text-4xl font-bold text-purple-600 mb-2">
            {rides.drivingRides.length + rides.passengerRides.length}
          </div>
          <p className="text-gray-600">Total Rides</p>
          <div className="mt-4">
            <FaRoad className="text-2xl text-purple-300 mx-auto" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyRides;