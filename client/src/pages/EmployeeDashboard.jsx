import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function EmployeeDashboard() {
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showComplaintDetails, setShowComplaintDetails] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [resolutionImage, setResolutionImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  
  // Pagination and filtering states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState("newest");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  
  const navigate = useNavigate();

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Check if user is employee
      if (!parsedUser.role.includes("employee")) {
        navigate("/login");
        return;
      }
    } else {
      navigate("/login");
      return;
    }
  }, [navigate]);

  useEffect(() => {
    // Load assigned complaints only when user is available
    if (user && user._id) {
      loadAssignedComplaints();
    }
  }, [user]);

  const loadAssignedComplaints = async () => {
    if (!user || !user._id) {
      console.error("User not available");
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5001/api/complaints/employee/${user._id}`);
      const data = await response.json();
      if (data.success) {
        setComplaints(data.complaints);
      }
    } catch (error) {
      console.error("Error loading assigned complaints:", error);
    }
  };

  // Filter and sort complaints
  const getFilteredAndSortedComplaints = () => {
    let filteredComplaints = [...complaints];

    // Apply status filter
    if (statusFilter !== "all") {
      filteredComplaints = filteredComplaints.filter(complaint => {
        switch (statusFilter) {
          case "completed":
            return complaint.status === "complaintSolved";
          case "notCompleted":
            return complaint.status !== "complaintSolved" && complaint.status !== "complaintRejected";
          case "pending":
            return complaint.status === "pending";
          case "rejected":
            return complaint.status === "complaintRejected";
          default:
            return true;
        }
      });
    }

    // Apply search filter
    if (searchTerm) {
      filteredComplaints = filteredComplaints.filter(complaint =>
        complaint.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.complainantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply sorting
    filteredComplaints.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt) - new Date(a.createdAt);
        case "oldest":
          return new Date(a.createdAt) - new Date(b.createdAt);
        case "priority":
          const priorityOrder = { "Critical": 4, "High": 3, "Medium": 2, "Low": 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case "title":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return filteredComplaints;
  };

  // Get paginated complaints
  const getPaginatedComplaints = () => {
    const filteredComplaints = getFilteredAndSortedComplaints();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredComplaints.slice(startIndex, endIndex);
  };

  // Get total pages
  const getTotalPages = () => {
    const filteredComplaints = getFilteredAndSortedComplaints();
    return Math.ceil(filteredComplaints.length / itemsPerPage);
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setCurrentPage(1); // Reset to first page when filters change
    if (filterType === "status") {
      setStatusFilter(value);
    } else if (filterType === "sort") {
      setSortBy(value);
    } else if (filterType === "search") {
      setSearchTerm(value);
    }
  };

  const handleComplaintClick = (complaint) => {
    setSelectedComplaint(complaint);
    setShowComplaintDetails(true);
  };

  const handleCompleteComplaint = (complaint) => {
    setSelectedComplaint(complaint);
    setResolutionNotes("");
    setResolutionImage(null);
    setImagePreview(null);
    setShowCompleteModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResolutionImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImageToCloudinary = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve({
          url: reader.result // Send base64 data to server
        });
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      let imageData = null;
      
      if (resolutionImage) {
        imageData = await uploadImageToCloudinary(resolutionImage);
      }

      const response = await fetch(`http://localhost:5001/api/complaints/${selectedComplaint._id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "complaintSolved",
          resolutionNotes,
          resolutionImage: imageData,
          completedBy: user._id
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: "success", text: "Complaint completed successfully!" });
        setShowCompleteModal(false);
        setSelectedComplaint(null);
        setResolutionNotes("");
        setResolutionImage(null);
        setImagePreview(null);
        
        // Reload complaints
        loadAssignedComplaints();
        
        setTimeout(() => {
          setMessage({ type: "", text: "" });
        }, 3000);
      } else {
        setMessage({ type: "error", text: data.message || "Failed to complete complaint" });
      }
    } catch (error) {
      console.error("Error completing complaint:", error);
      setMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Employee Dashboard
              </h1>
              <p className="text-gray-600">Welcome back, {user.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                Role: {user.role.join(", ")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            My Assigned Complaints
          </h2>
          <span className="text-sm text-gray-500">
            {complaints.length} complaints assigned
          </span>
        </div>

        {message.text && (
          <div className={`mb-6 p-4 rounded-md ${
            message.type === "success" 
              ? "bg-green-50 border border-green-200 text-green-700" 
              : "bg-red-50 border border-red-200 text-red-700"
          }`}>
            {message.text}
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <input
                type="text"
                placeholder="Search by title, name, or category..."
                value={searchTerm}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="notCompleted">Not Completed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => handleFilterChange("sort", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority">Priority</option>
                <option value="title">Title A-Z</option>
              </select>
            </div>
            {/* Items Per Page */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Items Per Page</label>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          {getPaginatedComplaints().length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No complaints found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {complaints.length === 0 
                  ? "You don't have any complaints assigned to you yet."
                  : "No complaints match your current filters."
                }
              </p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-gray-200">
                {getPaginatedComplaints().map((complaint) => (
                  <li key={complaint._id}>
                    <div className="px-4 py-4 sm:px-6 cursor-pointer hover:bg-gray-50" onClick={() => handleComplaintClick(complaint)}>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center mb-4 sm:mb-0">
                          <div className="flex-shrink-0">
                            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                              <span className="text-indigo-600 font-medium">
                                {complaint.complaintId}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4 min-w-0 flex-1">
                            <div className="text-sm font-medium text-gray-900 truncate">
                              {complaint.title}
                            </div>
                            <div className="text-sm text-gray-500 truncate">
                              {complaint.description}
                            </div>
                            <div className="text-xs text-gray-400 mt-1">
                              <span className="font-medium">Category:</span> {complaint.category} | 
                              <span className="font-medium ml-2">Priority:</span> {complaint.priority}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            complaint.status === "complaintRegistered"
                              ? "bg-yellow-100 text-yellow-800"
                              : complaint.status === "employeeAllotedToComplain"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-green-100 text-green-800"
                          }`}>
                            {complaint.status === "complaintRegistered" ? "Registered" :
                             complaint.status === "employeeAllotedToComplain" ? "Assigned" : "Solved"}
                          </span>
                          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4">
                            <span className="text-sm text-gray-500">
                              {new Date(complaint.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex space-x-2" onClick={(e) => e.stopPropagation()}>
                            {complaint.status === "employeeAllotedToComplain" && (
                              <button
                                onClick={() => handleCompleteComplaint(complaint)}
                                className="text-green-600 hover:text-green-900 text-sm font-medium"
                              >
                                Complete
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Pagination */}
              {getTotalPages() > 1 && (
                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === getTotalPages()}
                      className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                        <span className="font-medium">
                          {Math.min(currentPage * itemsPerPage, getFilteredAndSortedComplaints().length)}
                        </span>{' '}
                        of <span className="font-medium">{getFilteredAndSortedComplaints().length}</span> results
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                        <button
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span className="sr-only">Previous</span>
                          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </button>
                        
                        {/* Page numbers */}
                        {Array.from({ length: getTotalPages() }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              page === currentPage
                                ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                        
                        <button
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === getTotalPages()}
                          className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span className="sr-only">Next</span>
                          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Complaint Details Modal */}
      {showComplaintDetails && selectedComplaint && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Complaint Details
                </h3>
                <button
                  onClick={() => setShowComplaintDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column - Complaint Information */}
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Complaint Information</h4>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Complaint ID:</span>
                        <span className="text-gray-900">{selectedComplaint.complaintId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Title:</span>
                        <span className="text-gray-900">{selectedComplaint.title}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Category:</span>
                        <span className="text-gray-900">{selectedComplaint.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Priority:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          selectedComplaint.priority === "Critical" ? "bg-red-100 text-red-800" :
                          selectedComplaint.priority === "High" ? "bg-orange-100 text-orange-800" :
                          selectedComplaint.priority === "Medium" ? "bg-yellow-100 text-yellow-800" :
                          "bg-green-100 text-green-800"
                        }`}>
                          {selectedComplaint.priority}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Status:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          selectedComplaint.status === "complaintRegistered" ? "bg-yellow-100 text-yellow-800" :
                          selectedComplaint.status === "employeeAllotedToComplain" ? "bg-blue-100 text-blue-800" :
                          "bg-green-100 text-green-800"
                        }`}>
                          {selectedComplaint.status === "complaintRegistered" ? "Registered" :
                           selectedComplaint.status === "employeeAllotedToComplain" ? "Assigned" : "Solved"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Created:</span>
                        <span className="text-gray-900">{new Date(selectedComplaint.createdAt).toLocaleString()}</span>
                      </div>
                      {selectedComplaint.assignedAt && (
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Assigned At:</span>
                          <span className="text-gray-900">{new Date(selectedComplaint.assignedAt).toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Description</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedComplaint.description}</p>
                    </div>
                  </div>

                  {selectedComplaint.resolutionNotes && (
                    <div>
                      <h4 className="text-lg font-medium text-gray-900 mb-4">Resolution Notes</h4>
                      <div className="bg-green-50 rounded-lg p-4">
                        <p className="text-gray-900 whitespace-pre-wrap">{selectedComplaint.resolutionNotes}</p>
                      </div>
                    </div>
                  )}

                  {selectedComplaint.resolutionImage && selectedComplaint.resolutionImage.url && (
                    <div>
                      <h4 className="text-lg font-medium text-gray-900 mb-4">Resolution Image</h4>
                      <div className="bg-green-50 rounded-lg p-4">
                        <div className="flex flex-col items-center">
                          <img
                            src={selectedComplaint.resolutionImage.url}
                            alt="Resolution Image"
                            className="max-w-full h-auto max-h-64 rounded-lg shadow-md"
                          />
                          <div className="mt-3 text-center">
                            <a
                              href={selectedComplaint.resolutionImage.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                            >
                              View Full Size
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column - Complainant & Address Information */}
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Complainant Information</h4>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Name:</span>
                        <span className="text-gray-900">{selectedComplaint.complainantName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Email:</span>
                        <span className="text-gray-900">{selectedComplaint.complainantEmail}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Phone:</span>
                        <span className="text-gray-900">{selectedComplaint.complainantPhone}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Address Information</h4>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Street:</span>
                        <span className="text-gray-900">{selectedComplaint.address.street}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">City:</span>
                        <span className="text-gray-900">{selectedComplaint.address.city}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">State:</span>
                        <span className="text-gray-900">{selectedComplaint.address.state}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Pincode:</span>
                        <span className="text-gray-900">{selectedComplaint.address.pincode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Country:</span>
                        <span className="text-gray-900">{selectedComplaint.address.country}</span>
                      </div>
                    </div>
                  </div>

                  {/* Original Complaint Image */}
                  {selectedComplaint.complaintImage && selectedComplaint.complaintImage.url && (
                    <div>
                      <h4 className="text-lg font-medium text-gray-900 mb-4">Original Complaint Image</h4>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex flex-col items-center">
                          <img
                            src={selectedComplaint.complaintImage.url}
                            alt="Complaint Image"
                            className="max-w-full h-auto max-h-64 rounded-lg shadow-md"
                          />
                          <div className="mt-3 text-center">
                            <a
                              href={selectedComplaint.complaintImage.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                            >
                              View Full Size
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end mt-6 pt-6 border-t">
                {selectedComplaint.status === "employeeAllotedToComplain" && (
                  <button
                    onClick={() => handleCompleteComplaint(selectedComplaint)}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium mr-3"
                  >
                    Complete Complaint
                  </button>
                )}
                <button
                  onClick={() => setShowComplaintDetails(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Complete Complaint Modal */}
      {showCompleteModal && selectedComplaint && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">
                  Complete Complaint
                </h3>
                <button
                  onClick={() => setShowCompleteModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleCompleteSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Resolution Notes *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Describe how you resolved the complaint..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Completion Image (Optional)
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="resolution-image-upload"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                        >
                          <span>Upload a file</span>
                          <input
                            id="resolution-image-upload"
                            name="resolution-image-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="sr-only"
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                    </div>
                  </div>
                  {imagePreview && (
                    <div className="mt-4">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-32 w-32 object-cover rounded-md"
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-3 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => setShowCompleteModal(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:bg-green-400 disabled:cursor-not-allowed"
                  >
                    {loading ? "Completing..." : "Complete Complaint"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeDashboard; 