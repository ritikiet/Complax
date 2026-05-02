import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("complaints");
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showAssignComplaint, setShowAssignComplaint] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [assignLoading, setAssignLoading] = useState(false);
  const [createUserLoading, setCreateUserLoading] = useState(false);
  const [showComplaintDetails, setShowComplaintDetails] = useState(false);
  const [selectedComplaintForDetails, setSelectedComplaintForDetails] = useState(null);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee",
    department: "General",
    phone: "",
    address: ""
  });
  
  // Pagination and filtering states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState("newest");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  
  // User pagination and filtering states
  const [userCurrentPage, setUserCurrentPage] = useState(1);
  const [userItemsPerPage, setUserItemsPerPage] = useState(10);
  const [userSortBy, setUserSortBy] = useState("name");
  const [userSearchTerm, setUserSearchTerm] = useState("");
  
  const navigate = useNavigate();

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Check if user is admin
      if (!parsedUser.role.includes("admin")) {
        navigate("/login");
        return;
      }
    } else {
      navigate("/login");
      return;
    }

    // Load initial data
    loadComplaints();
    loadUsers();
  }, [navigate]);

  const loadComplaints = async () => {
    try {
      const response = await fetch("http://localhost:5001/api/complaints");
      const data = await response.json();
      if (data.success) {
        setComplaints(data.complaints);
      }
    } catch (error) {
      console.error("Error loading complaints:", error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await fetch("http://localhost:5001/api/users");
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Error loading users:", error);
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
          case "assigned":
            return complaint.status === "employeeAllotedToComplain";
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

  // User filtering and sorting functions
  const getFilteredAndSortedUsers = () => {
    let filteredUsers = [...users];

    // Apply search filter
    if (userSearchTerm) {
      filteredUsers = filteredUsers.filter(user =>
        user.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        user.department.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        (user.phone && user.phone.toLowerCase().includes(userSearchTerm.toLowerCase()))
      );
    }

    // Apply sorting
    filteredUsers.sort((a, b) => {
      switch (userSortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "email":
          return a.email.localeCompare(b.email);
        case "department":
          return a.department.localeCompare(b.department);
        case "role":
          return a.role.join(", ").localeCompare(b.role.join(", "));
        case "newest":
          return new Date(b.createdAt) - new Date(a.createdAt);
        case "oldest":
          return new Date(a.createdAt) - new Date(b.createdAt);
        default:
          return 0;
      }
    });

    return filteredUsers;
  };

  // Get paginated users
  const getPaginatedUsers = () => {
    const filteredUsers = getFilteredAndSortedUsers();
    const startIndex = (userCurrentPage - 1) * userItemsPerPage;
    const endIndex = startIndex + userItemsPerPage;
    return filteredUsers.slice(startIndex, endIndex);
  };

  // Get total pages for users
  const getUserTotalPages = () => {
    const filteredUsers = getFilteredAndSortedUsers();
    return Math.ceil(filteredUsers.length / userItemsPerPage);
  };

  // Handle user page change
  const handleUserPageChange = (page) => {
    setUserCurrentPage(page);
  };

  // Handle user filter changes
  const handleUserFilterChange = (filterType, value) => {
    setUserCurrentPage(1); // Reset to first page when filters change
    if (filterType === "sort") {
      setUserSortBy(value);
    } else if (filterType === "search") {
      setUserSearchTerm(value);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateUserLoading(true);
    try {
      const response = await fetch("http://localhost:5001/api/users/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newUser),
      });

      const data = await response.json();
      // console.log('Response data:', data);
      // console.log('Response status:', response.status);
      if (data.success) {
        alert("User created successfully!");
        setShowCreateUser(false);
        setNewUser({
          name: "",
          email: "",
          password: "",
          role: "employee",
          department: "General",
          phone: "",
          address: ""
        });
        loadUsers(); // Reload users list
      } else {
        // Show the specific error message from the backend
        // console.log('Error response:', data);
        alert(data.message || "Error creating user");
      }
    } catch (error) {
      console.error("Error creating user:", error);
      alert("Error creating user. Please try again.");
    } finally {
      setCreateUserLoading(false);
    }
  };

  const handleUserClick = (user) => {
    setSelectedUser(user);
    setEditingUser({
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      address: user.address || "",
      department: user.department || "",
      role: user.role
    });
    setIsEditing(false);
    setMessage({ type: "", text: "" });
    setShowUserDetails(true);
  };

  const handleDeleteUser = (user) => {
    // Prevent deletion of admin users
    if (user.role.includes("admin")) {
      alert("Admin users cannot be deleted!");
      return;
    }
    setUserToDelete(user);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      const response = await fetch(`http://localhost:5001/api/users/${userToDelete._id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (data.success) {
        // Remove user from the list
        setUsers(users.filter(u => u._id !== userToDelete._id));
        setShowDeleteConfirm(false);
        setUserToDelete(null);
        alert("User deleted successfully!");
      } else {
        alert("Error deleting user: " + data.message);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Error deleting user");
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch(`http://localhost:5001/api/users/${selectedUser._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingUser),
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: "success", text: "User updated successfully!" });
        setIsEditing(false);
        setSelectedUser(data.user);
        
        // Update the user in the users list
        setUsers(users.map(u => u._id === selectedUser._id ? data.user : u));
        
        // Update editing user with new data
        setEditingUser({
          name: data.user.name,
          email: data.user.email,
          phone: data.user.phone || "",
          address: data.user.address || "",
          department: data.user.department || "",
          role: data.user.role
        });
      } else {
        setMessage({ type: "error", text: data.message || "Failed to update user" });
      }
    } catch (error) {
      console.error("Error updating user:", error);
      setMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleAssignComplaint = (complaint) => {
    setSelectedComplaint(complaint);
    setSelectedEmployee("");
    setShowAssignComplaint(true);
  };

  const handleComplaintClick = (complaint) => {
    setSelectedComplaintForDetails(complaint);
    setShowComplaintDetails(true);
  };

  const confirmAssignComplaint = async () => {
    if (!selectedComplaint || !selectedEmployee) return;

    setAssignLoading(true);
    try {
      const response = await fetch(`http://localhost:5001/api/complaints/${selectedComplaint._id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "employeeAllotedToComplain",
          assignedTo: selectedEmployee
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Update the complaint in the list
        setComplaints(complaints.map(c => c._id === selectedComplaint._id ? data.complaint : c));
        setShowAssignComplaint(false);
        setSelectedComplaint(null);
        setSelectedEmployee("");
        alert("Complaint assigned successfully!");
      } else {
        alert("Error assigning complaint: " + data.message);
      }
    } catch (error) {
      console.error("Error assigning complaint:", error);
      alert("Error assigning complaint");
    } finally {
      setAssignLoading(false);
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
                Admin Dashboard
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

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab("complaints")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "complaints"
                  ? "border-indigo-500 text-indigo-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              All Complaints
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "users"
                  ? "border-indigo-500 text-indigo-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              All Users
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="mt-6">
          {activeTab === "complaints" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  All Complaints
                </h2>
                <span className="text-sm text-gray-500">
                  {getFilteredAndSortedComplaints().length} complaints
                </span>
              </div>

              {/* Filters and Search */}
              <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Search */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Search
                    </label>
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(e) => handleFilterChange("status", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="assigned">Assigned</option>
                      <option value="completed">Completed</option>
                      <option value="notCompleted">Not Completed</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>

                  {/* Sort By */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sort By
                    </label>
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Items Per Page
                    </label>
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
                        ? "No complaints have been registered yet."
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
                                    {complaint.assignedTo ? `Assigned: ${complaint.assignedTo.name}` : "Unassigned"}
                                  </span>
                                  <span className="text-sm text-gray-500">
                                    {new Date(complaint.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <div className="flex space-x-2" onClick={(e) => e.stopPropagation()}>
                                  {complaint.status === "complaintRegistered" && (
                                    <button
                                      onClick={() => handleAssignComplaint(complaint)}
                                      className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                    >
                                      Assign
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
                              Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{" "}
                              <span className="font-medium">
                                {Math.min(currentPage * itemsPerPage, getFilteredAndSortedComplaints().length)}
                              </span>{" "}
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
                              
                              {/* Page Numbers */}
                              {Array.from({ length: Math.min(5, getTotalPages()) }, (_, i) => {
                                let pageNum;
                                if (getTotalPages() <= 5) {
                                  pageNum = i + 1;
                                } else if (currentPage <= 3) {
                                  pageNum = i + 1;
                                } else if (currentPage >= getTotalPages() - 2) {
                                  pageNum = getTotalPages() - 4 + i;
                                } else {
                                  pageNum = currentPage - 2 + i;
                                }
                                
                                return (
                                  <button
                                    key={pageNum}
                                    onClick={() => handlePageChange(pageNum)}
                                    className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                      currentPage === pageNum
                                        ? "z-10 bg-indigo-50 border-indigo-500 text-indigo-600"
                                        : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                                    }`}
                                  >
                                    {pageNum}
                                  </button>
                                );
                              })}
                              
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
          )}

          {activeTab === "users" && (
            <div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 space-y-2 sm:space-y-0">
                <h2 className="text-2xl font-bold text-gray-900">All Users</h2>
                <button
                  onClick={() => setShowCreateUser(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium w-full sm:w-auto"
                >
                  Create New User
                </button>
              </div>

              {/* User Filters and Search */}
              <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Search Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                    <input
                      type="text"
                      placeholder="Search by name, email, department, or phone..."
                      value={userSearchTerm}
                      onChange={(e) => handleUserFilterChange("search", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  {/* Sort By */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                    <select
                      value={userSortBy}
                      onChange={(e) => handleUserFilterChange("sort", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="name">Name A-Z</option>
                      <option value="email">Email A-Z</option>
                      <option value="department">Department A-Z</option>
                      <option value="role">Role A-Z</option>
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                    </select>
                  </div>
                  {/* Items Per Page */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Items Per Page</label>
                    <select
                      value={userItemsPerPage}
                      onChange={(e) => {
                        setUserItemsPerPage(Number(e.target.value));
                        setUserCurrentPage(1);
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
                {getPaginatedUsers().length === 0 ? (
                  <div className="text-center py-12">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No users found</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {users.length === 0 
                        ? "No users have been created yet."
                        : "No users match your current filters."
                      }
                    </p>
                  </div>
                ) : (
                  <>
                    <ul className="divide-y divide-gray-200">
                      {getPaginatedUsers().map((user) => (
                        <li key={user._id}>
                          <div className="px-4 py-4 sm:px-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex items-center mb-4 sm:mb-0">
                                <div className="flex-shrink-0">
                                  <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                                    <span className="text-gray-600 font-medium">
                                      {user.name.charAt(0)}
                                    </span>
                                  </div>
                                </div>
                                <div className="ml-4 min-w-0 flex-1">
                                  <div className="text-sm font-medium text-gray-900 truncate">
                                    {user.name}
                                  </div>
                                  <div className="text-sm text-gray-500 truncate">
                                    {user.email}
                                  </div>
                                  <div className="text-sm text-gray-400 truncate">
                                    {user.phone || "No phone"}
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  user.role.includes("admin")
                                    ? "bg-red-100 text-red-800"
                                    : "bg-green-100 text-green-800"
                                }`}>
                                  {user.role.join(", ")}
                                </span>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4">
                                  <span className="text-sm text-gray-500">
                                    {user.department}
                                  </span>
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => handleUserClick(user)}
                                      className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                    >
                                      View Details
                                    </button>
                                    {!user.role.includes("admin") && (
                                      <button
                                        onClick={() => handleDeleteUser(user)}
                                        className="text-red-600 hover:text-red-900 text-sm font-medium"
                                      >
                                        Delete
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {/* User Pagination */}
                    {getUserTotalPages() > 1 && (
                      <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                        <div className="flex-1 flex justify-between sm:hidden">
                          <button
                            onClick={() => handleUserPageChange(userCurrentPage - 1)}
                            disabled={userCurrentPage === 1}
                            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          <button
                            onClick={() => handleUserPageChange(userCurrentPage + 1)}
                            disabled={userCurrentPage === getUserTotalPages()}
                            className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm text-gray-700">
                              Showing <span className="font-medium">{(userCurrentPage - 1) * userItemsPerPage + 1}</span> to{' '}
                              <span className="font-medium">
                                {Math.min(userCurrentPage * userItemsPerPage, getFilteredAndSortedUsers().length)}
                              </span>{' '}
                              of <span className="font-medium">{getFilteredAndSortedUsers().length}</span> results
                            </p>
                          </div>
                          <div>
                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                              <button
                                onClick={() => handleUserPageChange(userCurrentPage - 1)}
                                disabled={userCurrentPage === 1}
                                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <span className="sr-only">Previous</span>
                                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </button>
                              
                              {/* Page numbers */}
                              {Array.from({ length: getUserTotalPages() }, (_, i) => i + 1).map((page) => (
                                <button
                                  key={page}
                                  onClick={() => handleUserPageChange(page)}
                                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                    page === userCurrentPage
                                      ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                                      : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                  }`}
                                >
                                  {page}
                                </button>
                              ))}
                              
                              <button
                                onClick={() => handleUserPageChange(userCurrentPage + 1)}
                                disabled={userCurrentPage === getUserTotalPages()}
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
          )}
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Create New User
              </h3>
              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newUser.name}
                    onChange={(e) =>
                      setNewUser({ ...newUser, name: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={newUser.email}
                    onChange={(e) =>
                      setNewUser({ ...newUser, email: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser({ ...newUser, password: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Role
                  </label>
                  <select
                    value={newUser.role}
                    onChange={(e) =>
                      setNewUser({ ...newUser, role: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="employee">Employee</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Department
                  </label>
                  <input
                    type="text"
                    value={newUser.department}
                    onChange={(e) =>
                      setNewUser({ ...newUser, department: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={newUser.phone}
                    onChange={(e) =>
                      setNewUser({ ...newUser, phone: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateUser(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createUserLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center justify-center"
                  >
                    {createUserLoading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Creating...
                      </>
                    ) : (
                      "Create User"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && userToDelete && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 text-center mt-4">
                Delete User
              </h3>
              <p className="text-sm text-gray-500 text-center mt-2">
                Are you sure you want to delete <strong>{userToDelete.name}</strong>? This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setUserToDelete(null);
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteUser}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Delete User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {showUserDetails && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">
                  User Details
                </h3>
                <button
                  onClick={() => setShowUserDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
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

              <form onSubmit={handleEditUser} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={editingUser.name}
                      onChange={(e) =>
                        setEditingUser({ ...editingUser, name: e.target.value })
                      }
                      disabled={!isEditing}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:text-gray-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={editingUser.email}
                      onChange={(e) =>
                        setEditingUser({ ...editingUser, email: e.target.value })
                      }
                      disabled={!isEditing}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:text-gray-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={editingUser.phone}
                      onChange={(e) =>
                        setEditingUser({ ...editingUser, phone: e.target.value })
                      }
                      disabled={!isEditing}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:text-gray-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Department
                    </label>
                    <input
                      type="text"
                      value={editingUser.department}
                      onChange={(e) =>
                        setEditingUser({ ...editingUser, department: e.target.value })
                      }
                      disabled={!isEditing}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:text-gray-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Role
                    </label>
                    <select
                      value={editingUser.role[0]}
                      onChange={(e) =>
                        setEditingUser({ ...editingUser, role: [e.target.value] })
                      }
                      disabled={!isEditing}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:text-gray-500"
                    >
                      <option value="employee">Employee</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Created At
                    </label>
                    <input
                      type="text"
                      value={new Date(selectedUser.createdAt).toLocaleDateString()}
                      disabled
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 text-gray-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <textarea
                    rows={3}
                    value={editingUser.address}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, address: e.target.value })
                    }
                    disabled={!isEditing}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:text-gray-500"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-6 border-t">
                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                    >
                      Edit User
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:bg-indigo-400 disabled:cursor-not-allowed"
                      >
                        {loading ? "Saving..." : "Save Changes"}
                      </button>
                    </>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Assign Complaint Modal */}
      {showAssignComplaint && selectedComplaint && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Assign Complaint
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Assign complaint <strong>{selectedComplaint.title}</strong> to an employee.
              </p>
              <form onSubmit={(e) => { e.preventDefault(); confirmAssignComplaint(); }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Assign To
                  </label>
                  <select
                    value={selectedEmployee}
                    onChange={(e) => setSelectedEmployee(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Select an employee</option>
                    {users.filter(u => u.role.includes("employee")).map(user => (
                      <option key={user._id} value={user._id}>{user.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowAssignComplaint(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={assignLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:bg-indigo-400 disabled:cursor-not-allowed"
                  >
                    {assignLoading ? "Assigning..." : "Assign Complaint"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Complaint Details Modal */}
      {showComplaintDetails && selectedComplaintForDetails && (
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
                        <span className="text-gray-900">{selectedComplaintForDetails._id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Title:</span>
                        <span className="text-gray-900">{selectedComplaintForDetails.title}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Category:</span>
                        <span className="text-gray-900">{selectedComplaintForDetails.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Priority:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          selectedComplaintForDetails.priority === "Critical" ? "bg-red-100 text-red-800" :
                          selectedComplaintForDetails.priority === "High" ? "bg-orange-100 text-orange-800" :
                          selectedComplaintForDetails.priority === "Medium" ? "bg-yellow-100 text-yellow-800" :
                          "bg-green-100 text-green-800"
                        }`}>
                          {selectedComplaintForDetails.priority}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Status:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          selectedComplaintForDetails.status === "complaintRegistered" ? "bg-yellow-100 text-yellow-800" :
                          selectedComplaintForDetails.status === "employeeAllotedToComplain" ? "bg-blue-100 text-blue-800" :
                          "bg-green-100 text-green-800"
                        }`}>
                          {selectedComplaintForDetails.status === "complaintRegistered" ? "Registered" :
                           selectedComplaintForDetails.status === "employeeAllotedToComplain" ? "Assigned" : "Solved"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Created:</span>
                        <span className="text-gray-900">{new Date(selectedComplaintForDetails.createdAt).toLocaleString()}</span>
                      </div>
                      {selectedComplaintForDetails.assignedTo && (
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Assigned To:</span>
                          <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.name}</span>
                        </div>
                      )}
                      {selectedComplaintForDetails.assignedAt && (
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Assigned At:</span>
                          <span className="text-gray-900">{new Date(selectedComplaintForDetails.assignedAt).toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </div>

                                     {selectedComplaintForDetails.assignedTo && selectedComplaintForDetails.assignedTo.name && (
                     <div>
                       <h4 className="text-lg font-medium text-gray-900 mb-4">Assigned Employee Details</h4>
                       <div className="bg-blue-50 rounded-lg p-4 space-y-3">
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Name:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.name}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Email:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.email || "Not specified"}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Department:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.department || "Not specified"}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Phone:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.phone || "Not specified"}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Role:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.role ? selectedComplaintForDetails.assignedTo.role.join(", ") : "Not specified"}</span>
                         </div>
                       </div>
                     </div>
                   )}

                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Description</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedComplaintForDetails.description}</p>
                    </div>
                  </div>

                                     {selectedComplaintForDetails.resolutionNotes && (
                     <div>
                       <h4 className="text-lg font-medium text-gray-900 mb-4">Resolution Details</h4>
                       <div className="bg-green-50 rounded-lg p-4 space-y-3">
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Completed By:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.completedBy ? selectedComplaintForDetails.completedBy.name : "Not specified"}</span>
                         </div>
                         {selectedComplaintForDetails.resolvedAt && (
                           <div className="flex justify-between">
                             <span className="font-medium text-gray-700">Resolved At:</span>
                             <span className="text-gray-900">{new Date(selectedComplaintForDetails.resolvedAt).toLocaleString()}</span>
                           </div>
                         )}
                         <div>
                           <span className="font-medium text-gray-700">Resolution Notes:</span>
                           <p className="text-gray-900 whitespace-pre-wrap mt-2">{selectedComplaintForDetails.resolutionNotes}</p>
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
                        <span className="text-gray-900">{selectedComplaintForDetails.complainantName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Email:</span>
                        <span className="text-gray-900">{selectedComplaintForDetails.complainantEmail}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Phone:</span>
                        <span className="text-gray-900">{selectedComplaintForDetails.complainantPhone}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Address Information</h4>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Street:</span>
                        <span className="text-gray-900">{selectedComplaintForDetails.address.street}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">City:</span>
                        <span className="text-gray-900">{selectedComplaintForDetails.address.city}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">State:</span>
                        <span className="text-gray-900">{selectedComplaintForDetails.address.state}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Pincode:</span>
                        <span className="text-gray-900">{selectedComplaintForDetails.address.pincode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Country:</span>
                        <span className="text-gray-900">{selectedComplaintForDetails.address.country}</span>
                      </div>
                    </div>
                  </div>

                  {/* Image Section */}
                  {selectedComplaintForDetails.complaintImage && selectedComplaintForDetails.complaintImage.url && (
                    <div>
                      <h4 className="text-lg font-medium text-gray-900 mb-4">Attached Image</h4>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex flex-col items-center">
                          <img
                            src={selectedComplaintForDetails.complaintImage.url}
                            alt="Complaint Image"
                            className="max-w-full h-auto max-h-64 rounded-lg shadow-md"
                          />
                          <div className="mt-3 text-center">
                            <a
                              href={selectedComplaintForDetails.complaintImage.url}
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

                                     {/* Assigned Employee Section */}
                   {selectedComplaintForDetails.assignedTo && selectedComplaintForDetails.assignedTo.name && (
                     <div>
                       <h4 className="text-lg font-medium text-gray-900 mb-4">Assigned Employee</h4>
                       <div className="bg-blue-50 rounded-lg p-4 space-y-3">
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Name:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.name}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Email:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.email || "Not specified"}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Department:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.department || "Not specified"}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Phone:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.phone || "Not specified"}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="font-medium text-gray-700">Role:</span>
                           <span className="text-gray-900">{selectedComplaintForDetails.assignedTo.role ? selectedComplaintForDetails.assignedTo.role.join(", ") : "Not specified"}</span>
                         </div>
                       </div>
                     </div>
                   )}

                   {/* Resolution Image Section */}
                   {selectedComplaintForDetails.resolutionImage && selectedComplaintForDetails.resolutionImage.url && (
                     <div>
                       <h4 className="text-lg font-medium text-gray-900 mb-4">Resolution Image</h4>
                       <div className="bg-green-50 rounded-lg p-4">
                         <div className="flex flex-col items-center">
                           <img
                             src={selectedComplaintForDetails.resolutionImage.url}
                             alt="Resolution Image"
                             className="max-w-full h-auto max-h-64 rounded-lg shadow-md"
                           />
                           <div className="mt-3 text-center">
                             <a
                               href={selectedComplaintForDetails.resolutionImage.url}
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
    </div>
  );
}

export default AdminDashboard; 