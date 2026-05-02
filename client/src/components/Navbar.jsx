import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar({ user, setUser }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setShowDropdown(false);
    setShowMobileMenu(false);
    navigate("/");
  };

  const toggleMobileMenu = () => {
    setShowMobileMenu(!showMobileMenu);
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Link to="/" className="text-2xl font-bold text-indigo-600">
                ComplaintHub
              </Link>
            </div>
          </div>
          
          {/* Desktop menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <Link
                to="/"
                className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Home
              </Link>
              <Link
                to="/about"
                className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                About
              </Link>
                             <Link
                 to="/contact"
                 className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
               >
                 Contact
               </Link>
               <Link to="/register-complaint" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">Register Complaint</Link>
               <Link to="/track-complaint" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">Track Complaint</Link>
              
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    <span>Welcome, {user.name}</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {showDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                      <div className="px-4 py-2 text-sm text-gray-700 border-b">
                        <div className="font-medium">{user.name}</div>
                        <div className="text-gray-500">{user.email}</div>
                        <div className="text-gray-500">{user.phone || "No phone"}</div>
                        <div className="text-xs text-gray-400">Role: {user.role.join(", ")}</div>
                      </div>
                      
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowDropdown(false)}
                      >
                        User Profile
                      </Link>
                      
                      {user.role.includes("admin") ? (
                        <Link
                          to="/admin-dashboard"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setShowDropdown(false)}
                        >
                          Admin Dashboard
                        </Link>
                      ) : (
                        <Link
                          to="/employee-dashboard"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setShowDropdown(false)}
                        >
                          Employee Dashboard
                        </Link>
                      )}
                      
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Login
                </Link>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-indigo-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {/* Icon when menu is closed */}
              <svg
                className={`${showMobileMenu ? 'hidden' : 'block'} h-6 w-6`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
              {/* Icon when menu is open */}
              <svg
                className={`${showMobileMenu ? 'block' : 'hidden'} h-6 w-6`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      <div className={`md:hidden ${showMobileMenu ? 'block' : 'hidden'}`}>
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t border-gray-200">
          <Link
            to="/"
            className="text-gray-700 hover:text-indigo-600 block px-3 py-2 rounded-md text-base font-medium"
            onClick={() => setShowMobileMenu(false)}
          >
            Home
          </Link>
          <Link
            to="/about"
            className="text-gray-700 hover:text-indigo-600 block px-3 py-2 rounded-md text-base font-medium"
            onClick={() => setShowMobileMenu(false)}
          >
            About
          </Link>
          <Link
            to="/contact"
            className="text-gray-700 hover:text-indigo-600 block px-3 py-2 rounded-md text-base font-medium"
            onClick={() => setShowMobileMenu(false)}
          >
            Contact
          </Link>
                     <Link to="/register-complaint" className="text-gray-700 hover:text-indigo-600 block px-3 py-2 rounded-md text-base font-medium" onClick={() => setShowMobileMenu(false)}>Register Complaint</Link>
           <Link to="/track-complaint" className="text-gray-700 hover:text-indigo-600 block px-3 py-2 rounded-md text-base font-medium" onClick={() => setShowMobileMenu(false)}>Track Complaint</Link>
          
          {user ? (
            <div className="px-3 py-2 border-t border-gray-200">
              <div className="text-sm text-gray-700 mb-2 font-medium">
                Welcome, {user.name}
              </div>
              <div className="text-xs text-gray-500 mb-3">
                {user.email}
              </div>
              <div className="text-xs text-gray-500 mb-3">
                {user.phone || "No phone"}
              </div>
              <div className="text-xs text-gray-400 mb-3">
                Role: {user.role.join(", ")}
              </div>
              
              <Link
                to="/profile"
                className="block text-indigo-600 hover:text-indigo-700 text-base font-medium py-2"
                onClick={() => setShowMobileMenu(false)}
              >
                User Profile
              </Link>
              
              {user.role.includes("admin") ? (
                <Link
                  to="/admin-dashboard"
                  className="block text-indigo-600 hover:text-indigo-700 text-base font-medium py-2"
                  onClick={() => setShowMobileMenu(false)}
                >
                  Admin Dashboard
                </Link>
              ) : (
                <Link
                  to="/employee-dashboard"
                  className="block text-indigo-600 hover:text-indigo-700 text-base font-medium py-2"
                  onClick={() => setShowMobileMenu(false)}
                >
                  Employee Dashboard
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="block text-red-600 hover:text-red-700 text-base font-medium mt-3"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="px-3 py-2">
              <Link
                to="/login"
                className="bg-indigo-600 hover:bg-indigo-700 text-white block px-3 py-2 rounded-md text-base font-medium w-full text-center"
                onClick={() => setShowMobileMenu(false)}
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
