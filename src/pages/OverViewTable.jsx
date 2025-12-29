import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api_url, dashboard, get_doctors } from "../constants/constant";
import axios from "axios";

const OverviewTab = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardPage, setDashboardPage] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const dashboardRecordsPerPage = 8;

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const res = await axios.post(
          `${api_url}${dashboard}`,
          { receptionist_id: user.id },
          { headers: { "Content-Type": "application/json" } }
        );
        if (res.data.status === 1) {
          setDashboardData(res.data.result);
        }
      } catch (error) {
        alert("Sorry Something Went Wrong");
      } finally {
        setLoading(false);
      }
    };

    const fetchDoctors = async () => {
      try {
        const response = await axios.post(
          `${api_url}${get_doctors}`,
          {
            receptionist_id: user.id,
            hospital_id: user.hospital_id,
          },
          { headers: { "Content-Type": "application/json" } }
        );
        if (response.data.status === 1) {
          setDoctors(response.data.result || []);
        }
      } catch (err) {
         alert("sorry something went wrong",err);
      }
    };

    fetchDashboardData();
    fetchDoctors();
  }, [user]);

  const validDashboardBookings = (dashboardData?.today_bookings || []).filter(
    Boolean
  );
  const sortedDashboardBookings = [...validDashboardBookings].sort(
    (a, b) => b.id - a.id
  );
  const totalDashboardPages = Math.ceil(
    sortedDashboardBookings.length / dashboardRecordsPerPage
  );
  const paginatedDashboardBookings = sortedDashboardBookings.slice(
    (dashboardPage - 1) * dashboardRecordsPerPage,
    dashboardPage * dashboardRecordsPerPage
  );

  return (
    <div>
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Today Appointment
              </p>
              <p className="text-3xl font-bold text-gray-800">
                {loading ? "..." : dashboardData?.today ?? 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
              <i className="fas fa-users text-blue-600"></i>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Appointment
              </p>
              <p className="text-3xl font-bold text-gray-800">
                {loading ? "..." : dashboardData?.total ?? 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
              <i className="fas fa-clipboard-list text-green-500"></i>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Doctors</p>
              <p className="text-3xl font-bold text-gray-800">
                {loading ? "..." : dashboardData?.doctors ?? 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
              <i className="fas fa-user-md text-purple-500"></i>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Patients
              </p>
              <p className="text-3xl font-bold text-gray-800">
                {loading ? "..." : dashboardData?.patients ?? 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
              <i className="fas fa-user-injured text-red-500"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden mt-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">
            Recent Activity
          </h2>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {[
                  "ID",
                  "Patient",
                  "Doctor Name",
                  "Start Time",
                  "Title",
                  "Description",
                  "Status",
                  "Payment Name",
                ].map((col) => (
                  <th
                    key={col}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-4 text-center text-gray-500">
                    Loading…
                  </td>
                </tr>
              ) : !dashboardData?.today_bookings?.length ? (
                <tr>
                  <td colSpan={8} className="py-4 text-center text-gray-500">
                    No appointments found.
                  </td>
                </tr>
              ) : (
                paginatedDashboardBookings.map((appt) => (
                  <tr key={appt.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {appt.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {appt.customer_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {doctors.find((d) => d.id === appt.doctor_id)
                        ?.doctor_name || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appt.start_time}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appt.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appt.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          appt.status === 1
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {appt.status_name}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appt.payment_name}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex justify-between items-center p-4">
          <button
            onClick={() => setDashboardPage((prev) => Math.max(prev - 1, 1))}
            disabled={dashboardPage === 1}
            className={`px-4 py-2 rounded cursor-pointer ${
              dashboardPage === 1
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            }`}
          >
            Previous
          </button>
          <span className="text-sm text-gray-700">
            Page {dashboardPage} of {totalDashboardPages}
          </span>
          <button
            onClick={() =>
              setDashboardPage((prev) =>
                Math.min(prev + 1, totalDashboardPages)
              )
            }
            disabled={dashboardPage === totalDashboardPages}
            className={`px-4 py-2 rounded cursor-pointer ${
              dashboardPage === totalDashboardPages
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            }`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default OverviewTab;
