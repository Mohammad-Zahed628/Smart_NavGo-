import React, { useState, useEffect } from 'react';
import { FaUser, FaEnvelope, FaPhone, FaGraduationCap, FaCar, FaStar, FaLeaf, FaEdit, FaSave, FaTimes, FaChartLine, FaHistory } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

const Profile = ({ user }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    vehicleInfo: { hasVehicle: false, vehicleModel: '', vehicleCapacity: 4 }
  });
  const [stats, setStats] = useState({
    totalRides: 0,
    moneySaved: 0,
    carbonReduced: 0,
    ecoScore: 100
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        department: user.department || '',
        vehicleInfo: user.vehicleInfo || { hasVehicle: false, vehicleModel: '', vehicleCapacity: 4 }
      });
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/users/stats');
      setStats(res.data);
    } catch (error) {
      console.error('Failed to load stats');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.put('/users/profile', {
        phone: formData.phone,
        vehicleInfo: formData.vehicleInfo
      });
      
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const getEcoLevel = (score) => {
    if (score >= 180) return { level: 'Eco Champion', color: 'text-emerald-600', bg: 'bg-emerald-100' };
    if (score >= 150) return { level: 'Eco Friendly', color: 'text-green-600', bg: 'bg-green-100' };
    if (score >= 120) return { level: 'Eco Conscious', color: 'text-blue-600', bg: 'bg-blue-100' };
    return { level: 'Getting Started', color: 'text-gray-600', bg: 'bg-gray-100' };
  };

  const ecoLevel = getEcoLevel(stats.ecoScore);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your account and track your eco-impact</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden card-hover">
              <div className="gradient-bg p-6 text-white">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <FaUser className="text-2xl" />
                    </div>
                    <h2 className="text-2xl font-bold">Personal Information</h2>
                  </div>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 flex items-center space-x-2"
                  >
                    {isEditing ? <FaTimes /> : <FaEdit />}
                    <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FaUser className="inline mr-2 text-blue-600" />
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        disabled
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FaEnvelope className="inline mr-2 text-blue-600" />
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        disabled
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FaPhone className="inline mr-2 text-blue-600" />
                        Phone Number {isEditing && '*'}
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        disabled={!isEditing}
                        className={`w-full px-4 py-3 border rounded-lg ${
                          isEditing 
                            ? 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500' 
                            : 'bg-gray-50 border-gray-300'
                        }`}
                        required={isEditing}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FaGraduationCap className="inline mr-2 text-blue-600" />
                        Department
                      </label>
                      <input
                        type="text"
                        value={formData.department}
                        disabled
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg"
                      />
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <div className="flex items-center mb-4">
                      <FaCar className="text-blue-600 mr-2" />
                      <h3 className="font-bold text-gray-800">Vehicle Information</h3>
                    </div>
                    
                    <div className="space-y-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          name="vehicleInfo.hasVehicle"
                          checked={formData.vehicleInfo.hasVehicle}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className="h-5 w-5 text-blue-600 rounded"
                        />
                        <span className="ml-2">I have a vehicle and can offer rides</span>
                      </label>
                      
                      {formData.vehicleInfo.hasVehicle && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Vehicle Model
                            </label>
                            <input
                              type="text"
                              name="vehicleInfo.vehicleModel"
                              value={formData.vehicleInfo.vehicleModel || ''}
                              onChange={handleChange}
                              disabled={!isEditing}
                              placeholder="e.g., Swift Dzire"
                              className={`w-full px-3 py-2 border rounded-lg ${
                                isEditing 
                                  ? 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500' 
                                  : 'bg-gray-50 border-gray-300'
                              }`}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Capacity
                            </label>
                            <select
                              name="vehicleInfo.vehicleCapacity"
                              value={formData.vehicleInfo.vehicleCapacity || 4}
                              onChange={handleChange}
                              disabled={!isEditing}
                              className={`w-full px-3 py-2 border rounded-lg ${
                                isEditing 
                                  ? 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500' 
                                  : 'bg-gray-50 border-gray-300'
                              }`}
                            >
                              {[2, 3, 4, 5, 6, 7].map(num => (
                                <option key={num} value={num}>{num} seats</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {isEditing && (
                    <div className="flex justify-end pt-6 border-t">
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-8 py-3 gradient-bg text-white rounded-lg hover:opacity-90 font-medium flex items-center space-x-2 disabled:opacity-50"
                      >
                        {loading ? (
                          <div className="spinner"></div>
                        ) : (
                          <>
                            <FaSave />
                            <span>Save Changes</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden card-hover">
              <div className="gradient-bg p-6 text-white">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <FaChartLine className="text-2xl" />
                  </div>
                  <h2 className="text-2xl font-bold">Ride Statistics</h2>
                </div>
              </div>
              
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="text-center p-6 bg-blue-50 rounded-xl">
                    <div className="text-4xl font-bold text-blue-600 mb-2">{stats.totalRides}</div>
                    <p className="text-gray-600">Total Rides</p>
                    <div className="mt-4">
                      <FaHistory className="text-2xl text-blue-300 mx-auto" />
                    </div>
                  </div>
                  
                  <div className="text-center p-6 bg-green-50 rounded-xl">
                    <div className="text-4xl font-bold text-green-600 mb-2">₹{stats.moneySaved}</div>
                    <p className="text-gray-600">Money Saved</p>
                    <div className="mt-4">
                      <FaStar className="text-2xl text-green-300 mx-auto" />
                    </div>
                  </div>
                  
                  <div className="text-center p-6 bg-emerald-50 rounded-xl">
                    <div className="text-4xl font-bold text-emerald-600 mb-2">{stats.carbonReduced} kg</div>
                    <p className="text-gray-600">CO₂ Reduced</p>
                    <div className="mt-4">
                      <FaLeaf className="text-2xl text-emerald-300 mx-auto" />
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="font-bold text-gray-800 mb-4">How your eco-score is calculated:</h3>
                  <ul className="space-y-3 text-gray-600">
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">+10</span>
                      <span>For every ride you offer as a driver</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">+5</span>
                      <span>For every ride you join as a passenger</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">+2</span>
                      <span>For every positive rating received</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-red-500 mr-2">-5</span>
                      <span>For cancelling a confirmed ride</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden card-hover">
              <div className="gradient-bg p-6 text-white">
                <h2 className="text-2xl font-bold">Eco Impact</h2>
              </div>
              
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className={`h-32 w-32 rounded-full ${ecoLevel.bg} flex items-center justify-center mx-auto mb-4`}>
                    <FaLeaf className={`text-6xl ${ecoLevel.color}`} />
                  </div>
                  <div className="text-4xl font-bold mb-2">{stats.ecoScore}</div>
                  <div className={`text-lg font-bold ${ecoLevel.color} mb-1`}>{ecoLevel.level}</div>
                  <p className="text-gray-600">Your environmental impact score</p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Score Progress</span>
                      <span className="text-sm font-medium">{stats.ecoScore}/200</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full"
                        style={{ width: `${Math.min((stats.ecoScore / 200) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="text-center mt-6">
                    <p className="text-gray-600 text-sm">
                      {stats.ecoScore < 120 
                        ? 'Keep sharing rides to increase your eco-score!'
                        : stats.ecoScore < 150
                        ? 'Great job! You\'re making a positive impact.'
                        : 'You\'re an eco-hero! Thank you for your contributions.'
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden card-hover">
              <div className="gradient-bg p-6 text-white">
                <h2 className="text-2xl font-bold">Quick Actions</h2>
              </div>
              
              <div className="p-6">
                <div className="space-y-4">
                  <a 
                    href="/offer-ride"
                    className="flex items-center justify-between p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-100 p-2 rounded-lg">
                        <FaCar className="text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Offer a Ride</p>
                        <p className="text-sm text-gray-600">Share your ride</p>
                      </div>
                    </div>
                  </a>
                  
                  <a 
                    href="/find-ride"
                    className="flex items-center justify-between p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="bg-green-100 p-2 rounded-lg">
                        <FaUser className="text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">Find a Ride</p>
                        <p className="text-sm text-gray-600">Join others</p>
                      </div>
                    </div>
                  </a>
                  
                  <a 
                    href="/my-rides"
                    className="flex items-center justify-between p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="bg-purple-100 p-2 rounded-lg">
                        <FaHistory className="text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">My Rides</p>
                        <p className="text-sm text-gray-600">View history</p>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden card-hover">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
                <h2 className="text-2xl font-bold">Account Type</h2>
              </div>
              
              <div className="p-6">
                <div className="text-center mb-4">
                  <div className="h-16 w-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                    {user?.userType === 'student' ? 'S' : 'F'}
                  </div>
                  <p className="text-xl font-bold capitalize">{user?.userType}</p>
                  <p className="text-gray-600">{user?.department}</p>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Member Since</span>
                    <span className="font-medium">{new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Rating</span>
                    <span className="font-medium flex items-center">
                      <FaStar className="text-yellow-500 mr-1" />
                      {user?.rating || '5.0'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <span className="font-medium text-green-600">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;