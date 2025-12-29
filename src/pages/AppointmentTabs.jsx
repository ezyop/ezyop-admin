import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { api_url, booking_list, booking_status_change, get_doctors } from "../constants/constant";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import AppointmentModal from "../Components/Modals/AppoitmentModal";
import CalendarView from "../Components/Calendar/CalendarView";
import AppointmentStatusPanel from "../Components/Appointment/AppointmentStatusPanel";

const AppointmentsTab = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatusId, setFilterStatusId] = useState("all");
  const [appointmentPage, setAppointmentPage] = useState(1);
  const [showNewAppointmentModal, setShowNewAppointmentModal] = useState(false);
  const [isTodayModalOpen, setIsTodayModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [calendarView, setCalendarView] = useState("month");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [expandedDates, setExpandedDates] = useState([]);

  const backgroundColor = "#9345fc";

  const statusOptions = useMemo(() => {
    const unique = new Map();
    appointments.forEach((appt) => {
      if (appt.status && appt.status_name && !unique.has(appt.status)) {
        unique.set(appt.status, {
          id: appt.status,
          name: appt.status_name,
        });
      }
    });
    return [{ id: "all", name: "All" }, ...Array.from(unique.values())];
  }, [appointments]);

  const filteredAppointments = appointments
    .filter((appointment) =>
      filterStatusId === "all" ? true : appointment.status === filterStatusId
    )
    .filter((appointment) =>
      searchTerm
        ? String(appointment.id)
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        : true
    );

  const fetchAppointments = async () => {
    setLoading(true);
    try {
     

      const res = await fetch(`${api_url}${booking_list}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receptionist_id: user.id }),
      });

      const data = await res.json();

      if (res.ok && data.status === 1 && Array.isArray(data.result)) {
        setAppointments(data.result);
      } else {
        setAppointments([]);
      }
    } catch (err) {
      setAppointments([]);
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
      alert("sorry something went wrong");
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchAppointments();
      fetchDoctors();
    }
  }, [user.id]);

  const recordsPerPage = 8;
  const totalAppointmentPage = Math.ceil(appointments.length / recordsPerPage);
  const sortedAppointments = [...appointments].sort((a, b) => b.id - a.id);
  const paginatedAppointments = sortedAppointments.slice(
    (appointmentPage - 1) * recordsPerPage,
    appointmentPage * recordsPerPage
  );

  const getApptColor = (statusName) => {
    switch (statusName?.toLowerCase()) {
      case "waiting for confirmation":
        return "bg-yellow-100 text-yellow-800";
      case "your booking confirmed":
        return "bg-green-100 text-green-800";
      case "your booking rejected":
        return "bg-red-100 text-red-800";
      case "booking completed":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleAppointmentClick = (appointment) => {
    setSelectedAppointment(appointment);
    setIsTodayModalOpen(true);
  };

  const handleCancel = async (appointment) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );
    if (!confirmCancel) return;

    try {
      const response = await axios.post(
        `${api_url}${booking_status_change}`,
        {
          booking_request_id: appointment.id,
          slug: "booking_rejected",
        }
      );

      if (response.data.status === 1) {
        alert("Appointment cancelled successfully!");
        await fetchAppointments();
      } else {
        alert("Cancellation failed: " + response.data.message);
      }
    } catch (error) {
      alert("An error occurred while cancelling the appointment.");
    }
  };

  const toggleExpandedDate = (date) => {
    const dateStr = date.toDateString();
    setExpandedDates((prev) =>
      prev.includes(dateStr)
        ? prev.filter((d) => d !== dateStr)
        : [...prev, dateStr]
    );
  };

  return (
    <div>
      {/* Breadcrumbs */}
      <div className="flex items-center mb-6 text-sm">
        <span className="text-gray-600">Dashboard</span>
        <i className="fas fa-chevron-right text-gray-400 mx-2 text-xs"></i>
        <span className="text-gray-800 font-medium">Appointments</span>
      </div>

      {/* Header and Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Appointments Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage and schedule patient appointments
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowNewAppointmentModal(true)}
            className={`px-4 py-2 text-white rounded-lg flex items-center cursor-pointer !rounded-button  cursor-pointer whitespace-nowrap bg-[${backgroundColor}]`}
          >
            <i className="fas fa-plus mr-2"></i>
            New Appointment
          </button>
        </div>
      </div>

      {/* Appointment Records Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden mt-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">
            Appointment Records
          </h2>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {[
                  "ID",
                  "Patient",
                  "Receptionist Name",
                  "Doctor Name",
                  "Start Time",
                  "Title",
                  "Description",
                  "Token Number",
                  "Status",
                  "Payment Mode",
                  "Actions",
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
                  <td colSpan={11} className="py-4 text-center text-gray-500">
                    Loading…
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-4 text-center text-gray-500">
                    No appointments found.
                  </td>
                </tr>
              ) : (
                paginatedAppointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {appt.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {appt.customer_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {appt.receptionist_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {doctors.find((d) => d.id === appt.doctor_id)
                        ?.doctor_name || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appt.date} {appt.time || appt.start_time}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appt.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appt.description
                        ?.split(" ")
                        .slice(0, 2)
                        .join(" ") +
                        (appt.description?.split(" ").length > 2
                          ? "..."
                          : "")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appt.token_number}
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
                      {appt.payment_name || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-2">
                      {(appt.status === 1 || appt.status === 2) && (
                        <button
                          onClick={() => handleCancel(appt)}
                          className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-semibold hover:bg-red-200 transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex justify-between items-center p-4">
          <button
            onClick={() =>
              setAppointmentPage((prev) => Math.max(prev - 1, 1))
            }
            disabled={appointmentPage === 1}
            className={`px-4 py-2 rounded cursor-pointer ${
              appointmentPage === 1
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            }`}
          >
            Previous
          </button>
          <span className="text-sm text-gray-700">
            Page {appointmentPage} of {totalAppointmentPage}
          </span>
          <button
            onClick={() =>
              setAppointmentPage((prev) =>
                Math.min(prev + 1, totalAppointmentPage)
              )
            }
            disabled={appointmentPage === totalAppointmentPage}
            className={`px-4 py-2 rounded cursor-pointer ${
              appointmentPage === totalAppointmentPage
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            }`}
          >
            Next
          </button>
        </div>
      </div>

      {/* Calendar and Today's Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-10">
        <div className="lg:col-span-2">
          <CalendarView
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            calendarView={calendarView}
            setCalendarView={setCalendarView}
            appointments={appointments}
            doctors={doctors}
            expandedDates={expandedDates}
            toggleExpandedDate={toggleExpandedDate}
            handleAppointmentClick={handleAppointmentClick}
          />
        </div>

        <AppointmentStatusPanel
          filteredAppointments={filteredAppointments}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterStatusId={filterStatusId}
          setFilterStatusId={setFilterStatusId}
          statusOptions={statusOptions}
          doctors={doctors}
          handleAppointmentClick={handleAppointmentClick}
          getApptColor={getApptColor}
          setShowNewAppointmentModal={setShowNewAppointmentModal}
        />
      </div>

      {/* Appointment Detail Modal */}
      {isTodayModalOpen && selectedAppointment && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-black cursor-pointer"
              onClick={() => setIsTodayModalOpen(false)}
            >
              &times;
            </button>

            <h2 className="text-lg font-semibold mb-4">
              Appointment Details
            </h2>
            <div className="space-y-2 text-sm text-gray-700">
              <p>
                <strong>Booking ID:</strong> #{selectedAppointment.id}
              </p>
              <p>
                <strong>Date & Time:</strong> {selectedAppointment.start_time}
              </p>
              <p>
                <strong>Doctor:</strong>{" "}
                {doctors.find(
                  (d) => d.id === selectedAppointment.doctor_id
                )?.doctor_name || "N/A"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* New Appointment Modal */}
      <AppointmentModal
        showModal={showNewAppointmentModal}
        setShowModal={setShowNewAppointmentModal}
        fetchAppointments={fetchAppointments}
      />
    </div>
  );
};

export default AppointmentsTab;