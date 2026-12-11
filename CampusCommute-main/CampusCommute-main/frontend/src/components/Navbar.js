import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaCar, FaUser, FaSignOutAlt, FaHome, FaSearch, FaPlus, FaHistory } from 'react-icons/fa';

const Navbar = ({ user, logout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
           
            <span className="text-white text-xl font-bold">CampusCommute</span>
          </Link>

          <div className="flex items-center space-x-6">
            {user ? (
              <>
                <Link to="/" className="text-white hover:text-blue-200 flex items-center space-x-1">
                  <FaHome />
                  <span>Dashboard</span>
                </Link>
                <Link to="/find-ride" className="text-white hover:text-blue-200 flex items-center space-x-1">
                  <FaSearch />
                  <span>Find Ride</span>
                </Link>
                <Link to="/offer-ride" className="text-white hover:text-blue-200 flex items-center space-x-1">
                  <FaPlus />
                  <span>Offer Ride</span>
                </Link>
                <Link to="/my-rides" className="text-white hover:text-blue-200 flex items-center space-x-1">
                  <FaHistory />
                  <span>My Rides</span>
                </Link>

                <div className="relative group">
                  <button className="flex items-center space-x-2 text-white hover:text-blue-200">
                    <div className="h-8 w-8 bg-white rounded-full flex items-center justify-center">
                      <FaUser className="text-blue-600" />
                    </div>
                    <span>{user.name.split(' ')[0]}</span>
                  </button>
                  
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 hidden group-hover:block z-50">
                    <Link to="/profile" className="block px-4 py-2 hover:bg-gray-100 text-gray-800">
                      Profile
                    </Link>
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600 flex items-center space-x-2">
                      <FaSignOutAlt />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-white hover:text-blue-200">
                  Login
                </Link>
                <Link to="/register" className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 font-medium shadow">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;