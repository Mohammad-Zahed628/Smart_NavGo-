import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCar, FaUsers, FaLeaf, FaSearch, FaPlusCircle, FaMapMarkerAlt, FaClock, FaCalendarAlt, FaStar } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRides: 0,
    moneySaved: 0,
    carbonReduced: 0,
    ecoScore: 100
  });
  const [availableRides, setAvailableRides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, ridesRes] = await Promise.all([
        axios.get('/users/stats'),
        axios.get('/rides')
      ]);
      
      setStats(statsRes.data);
      setAvailableRides(ridesRes.data.slice(0, 3));
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const addSampleData = async () => {
    try {
      await axios.post('/seed');
      toast.success('Sample data added!');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to add sample data');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800 mb-3">Welcome to CampusCommute</h1>
        <p className="text-gray-600 text-lg">Smart ride-sharing for college community</p>
      </div>

      {availableRides.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8 text-center">
          <p className="text-yellow-800 mb-4">No rides available yet. Add sample data to get started!</p>
          <button
            onClick={addSampleData}
            className="bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600"
          >
            Add Sample Rides
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500">Total Rides Shared</p>
              <p className="text-3xl font-bold mt-2 text-blue-600">{stats.totalRides}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <FaUsers className="text-2xl text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500">Money Saved</p>
              <p className="text-3xl font-bold mt-2 text-green-600">₹{stats.moneySaved}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <FaCar className="text-2xl text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500">Eco Score</p>
              <p className="text-3xl font-bold mt-2 text-emerald-600">{stats.ecoScore}</p>
            </div>
            <div className="bg-emerald-100 p-3 rounded-full">
              <FaLeaf className="text-2xl text-emerald-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link 
          to="/find-ride" 
          className="gradient-bg text-white rounded-xl shadow-lg p-8 card-hover"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 p-3 rounded-lg backdrop-blur-sm">
              <FaSearch className="text-2xl" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Find a Ride</h3>
              <p className="opacity-90 mt-1">Browse available rides matching your route</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/offer-ride" 
          className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl shadow-lg p-8 card-hover"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 p-3 rounded-lg backdrop-blur-sm">
              <FaPlusCircle className="text-2xl" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Offer a Ride</h3>
              <p className="opacity-90 mt-1">Share your ride and help others commute</p>
            </div>
          </div>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="gradient-bg p-6 text-white">
          <h2 className="text-2xl font-bold">Available Rides Today</h2>
        </div>
        
        <div className="p-6">
          {availableRides.length === 0 ? (
            <div className="text-center py-8">
              <FaCar className="text-4xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No rides available at the moment</p>
              <button
                onClick={addSampleData}
                className="mt-4 gradient-bg text-white px-6 py-2 rounded-lg hover:opacity-90"
              >
                Add Sample Rides
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {availableRides.map((ride) => (
                <div key={ride.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="space-y-3 flex-grow">
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                          {format(new Date(ride.departureTime), 'MMM d, yyyy')}
                        </div>
                        <div className="flex items-center space-x-2 text-gray-600">
                          <FaClock />
                          <span>{format(new Date(ride.departureTime), 'hh:mm a')}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-start space-x-3">
                          <FaMapMarkerAlt className="text-red-500 mt-1" />
                          <div>
                            <p className="font-medium">From: {ride.origin.address}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-3">
                          <FaMapMarkerAlt className="text-green-500 mt-1" />
                          <div>
                            <p className="font-medium">To: {ride.destination.address}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <FaUsers className="text-gray-400" />
                          <span>{ride.currentOccupancy}/{ride.availableSeats} seats</span>
                        </div>
                        {ride.pricePerSeat > 0 && (
                          <div className="text-green-600 font-medium">
                            ₹{ride.pricePerSeat} per seat
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="ml-6 text-right">
                      <div className="flex items-center justify-end space-x-2 mb-3">
                        <div className="text-right">
                          <p className="font-medium">{ride.driver?.name}</p>
                          <p className="text-sm text-gray-500">
                            {ride.driver?.userType} • {ride.driver?.department}
                          </p>
                        </div>
                        <div className="h-10 w-10 gradient-bg rounded-full flex items-center justify-center text-white">
                          {ride.driver?.name?.charAt(0)}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-end space-x-1 mb-4">
                        <FaStar className="text-yellow-500" />
                        <span className="font-medium">{ride.driver?.rating}</span>
                      </div>
                      
                      <Link 
                        to={`/ride/${ride.id}`}
                        className="inline-block gradient-bg text-white px-6 py-2 rounded-lg hover:opacity-90"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
              
              {availableRides.length > 0 && (
                <div className="text-center mt-6">
                  <Link 
                    to="/find-ride" 
                    className="inline-block border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-lg hover:bg-blue-50 font-medium"
                  >
                    View All Rides
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;