import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function ComplaintTracker() {
  const [complaintId, setComplaintId] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleTrackComplaint = async (e) => {
    e.preventDefault();
    if (!complaintId.trim()) {
      setError("Please enter a complaint ID");
      return;
    }

    // Basic validation for complaint ID
    if (complaintId.trim().length < 3) {
      setError("Invalid complaint ID format. Complaint ID should be at least 3 characters long.");
      return;
    }

    setLoading(true);
    setError("");
    setComplaint(null);

    try {
      const response = await fetch(`http://localhost:5001/api/complaints/track/${complaintId}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.message || "Complaint not found");
        return;
      }
      
      const data = await response.json();

      if (data.success) {
        setComplaint(data.complaint);
      } else {
        setError(data.message || "Complaint not found");
      }
    } catch (error) {
      console.error("Error tracking complaint:", error);
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "employeeAllotedToComplain":
        return "bg-blue-100 text-blue-800";
      case "complaintSolved":
        return "bg-green-100 text-green-800";
      case "complaintRejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "employeeAllotedToComplain":
        return "Assigned to Employee";
      case "complaintSolved":
        return "Resolved";
      case "complaintRejected":
        return "Rejected";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-indigo-600 px-6 py-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-white mb-2">Complaint Tracker</h1>
              <p className="text-indigo-200">
                Track your complaint status using your Complaint ID
              </p>
            </div>
          </div>

          {/* Search Form */}
          <div className="px-6 py-8">
            <form onSubmit={handleTrackComplaint} className="max-w-md mx-auto">
              <div className="mb-6">
                <label htmlFor="complaintId" className="block text-sm font-medium text-gray-700 mb-2">
                  Complaint ID
                </label>
                <input
                  type="text"
                  id="complaintId"
                  value={complaintId}
                  onChange={(e) => setComplaintId(e.target.value)}
                  placeholder="Enter your complaint ID"
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-md disabled:bg-indigo-400 disabled:cursor-not-allowed"
              >
                {loading ? "Tracking..." : "Track Complaint"}
              </button>
            </form>

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-700">{error}</p>
              </div>
            )}
          </div>

          {/* Complaint Details */}
          {complaint && (
            <div className="px-6 pb-8">
              <div className="border-t border-gray-200 pt-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Complaint Details</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Column - Basic Complaint Info */}
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Complaint ID:</span>
                          <span className="text-gray-900">{complaint.complaintId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Title:</span>
                          <span className="text-gray-900">{complaint.title}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Category:</span>
                          <span className="text-gray-900">{complaint.category}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Priority:</span>
                          <span className="text-gray-900">{complaint.priority}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Status:</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(complaint.status)}`}>
                            {getStatusText(complaint.status)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Registered On:</span>
                          <span className="text-gray-900">{new Date(complaint.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Description</h3>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-gray-900 whitespace-pre-wrap">{complaint.description}</p>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Complainant Information</h3>
                      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Name:</span>
                          <span className="text-gray-900">{complaint.complainantName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Email:</span>
                          <span className="text-gray-900">{complaint.complainantEmail}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Phone:</span>
                          <span className="text-gray-900">{complaint.complainantPhone}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Address Information</h3>
                      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Street:</span>
                          <span className="text-gray-900">{complaint.address.street}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">City:</span>
                          <span className="text-gray-900">{complaint.address.city}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">State:</span>
                          <span className="text-gray-900">{complaint.address.state}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Pincode:</span>
                          <span className="text-gray-900">{complaint.address.pincode}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">Country:</span>
                          <span className="text-gray-900">{complaint.address.country}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Assignment & Resolution Info */}
                  <div className="space-y-6">
                    {/* Assigned Employee Details */}
                    {complaint.assignedTo && complaint.assignedTo.name && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Assigned Employee</h3>
                        <div className="bg-blue-50 rounded-lg p-4 space-y-3">
                          <div className="flex justify-between">
                            <span className="font-medium text-gray-700">Name:</span>
                            <span className="text-gray-900">{complaint.assignedTo.name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium text-gray-700">Email:</span>
                            <span className="text-gray-900">{complaint.assignedTo.email || "Not specified"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium text-gray-700">Department:</span>
                            <span className="text-gray-900">{complaint.assignedTo.department || "Not specified"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium text-gray-700">Phone:</span>
                            <span className="text-gray-900">{complaint.assignedTo.phone || "Not specified"}</span>
                          </div>
                          {complaint.assignedAt && (
                            <div className="flex justify-between">
                              <span className="font-medium text-gray-700">Assigned On:</span>
                              <span className="text-gray-900">{new Date(complaint.assignedAt).toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Resolution Details */}
                    {complaint.resolutionNotes && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Resolution Details</h3>
                        <div className="bg-green-50 rounded-lg p-4 space-y-3">
                          <div className="flex justify-between">
                            <span className="font-medium text-gray-700">Completed By:</span>
                            <span className="text-gray-900">{complaint.completedBy ? complaint.completedBy.name : "Not specified"}</span>
                          </div>
                          {complaint.resolvedAt && (
                            <div className="flex justify-between">
                              <span className="font-medium text-gray-700">Resolved At:</span>
                              <span className="text-gray-900">{new Date(complaint.resolvedAt).toLocaleString()}</span>
                            </div>
                          )}
                          <div>
                            <span className="font-medium text-gray-700">Resolution Notes:</span>
                            <p className="text-gray-900 whitespace-pre-wrap mt-2">{complaint.resolutionNotes}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Resolution Image */}
                    {complaint.resolutionImage && complaint.resolutionImage.url && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Resolution Image</h3>
                        <div className="bg-green-50 rounded-lg p-4">
                          <div className="flex flex-col items-center">
                            <img
                              src={complaint.resolutionImage.url}
                              alt="Resolution Image"
                              className="max-w-full h-auto max-h-64 rounded-lg shadow-md"
                            />
                            <div className="mt-3 text-center">
                              <a
                                href={complaint.resolutionImage.url}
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

                    {/* Original Complaint Image */}
                    {complaint.complaintImage && complaint.complaintImage.url && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Original Complaint Image</h3>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="flex flex-col items-center">
                            <img
                              src={complaint.complaintImage.url}
                              alt="Complaint Image"
                              className="max-w-full h-auto max-h-64 rounded-lg shadow-md"
                            />
                            <div className="mt-3 text-center">
                              <a
                                href={complaint.complaintImage.url}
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
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="text-center">
              <button
                onClick={() => navigate("/")}
                className="text-indigo-600 hover:text-indigo-800 font-medium"
              >
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComplaintTracker; 