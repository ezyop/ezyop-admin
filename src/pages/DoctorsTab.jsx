import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import {
  api_url,
  delete_doctor_times,
  get_departments,
  get_doctor_times,
  get_doctors,
  img_url,
} from "../constants/constant";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import DoctorSlotModal from "../Components/Modals/DoctorSlotModal";

const DoctorsTab = () => {
  const { user } = useAuth();
  const [doctorList, setDoctorList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [doctorSlots, setDoctorSlots] = useState({});
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [activeDoctor, setActiveDoctor] = useState(null);
  const [slotSuccessMessage, setSlotSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchInitialData = useCallback(async () => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      const doctorsRes = await axios.post(`${api_url}${get_doctors}`, {
        receptionist_id: user.id,
        hospital_id: user.hospital_id,
      });

      if (doctorsRes.data.status === 1 && doctorsRes.data.result) {
        const doctors = doctorsRes.data.result;
        setDoctorList(doctors);
        setFilteredDoctors(doctors);

        if (doctors.length > 0) {
          setSelectedDoctor(doctors[0].id);
        }
      } else {
        setDoctorList([]);
        setFilteredDoctors([]);
      }

      const deptRes = await axios.post(`${api_url}${get_departments}`, {
        receptionist_id: user.id,
      });

      if (deptRes.data.status === 1) {
        setDepartments(deptRes.data.result);
      }
    } catch (err) {
      alert("Sorry, something went wrong while loading data");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const fetchDoctorSlots = useCallback(
    async (doctorId) => {
      if (!user?.hospital_id || !doctorId) return;

      try {
        const res = await axios.post(`${api_url}${get_doctor_times}`, {
          hospital_id: user.hospital_id,
          doctor_id: doctorId,
        });

        setDoctorSlots((prev) => ({
          ...prev,
          [doctorId]: res.data.result || [],
        }));
      } catch (error) {
        setDoctorSlots((prev) => ({
          ...prev,
          [doctorId]: [],
        }));
      }
    },
    [user?.hospital_id]
  );

  useEffect(() => {
    let filtered = doctorList;

    if (selectedDept) {
      filtered = filtered.filter(
        (doc) => doc.specialist === parseInt(selectedDept)
      );
    }

    setFilteredDoctors(filtered);

    if (filtered.length > 0) {
      const isCurrentDoctorInList = filtered.some(
        (doc) => doc.id === parseInt(selectedDoctor)
      );

      if (!isCurrentDoctorInList) {
        setSelectedDoctor(filtered[0].id);
      }
    } else {
      setSelectedDoctor("");
    }
  }, [selectedDept, doctorList]);

  useEffect(() => {
    if (selectedDoctor && !doctorSlots[selectedDoctor]) {
      fetchDoctorSlots(selectedDoctor);
    }
  }, [selectedDoctor, doctorSlots, fetchDoctorSlots]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleDeleteSlot = async (slotId, doctorId) => {
    if (confirm("Are you sure you want to delete this slot?")) {
      try {
        const res = await axios.post(`${api_url}${delete_doctor_times}`, {
          id: slotId,
        });

        if (res.data.status === 1) {
          await fetchDoctorSlots(doctorId);
          setSlotSuccessMessage("Slot deleted successfully!");
          setTimeout(() => setSlotSuccessMessage(""), 3000);
        } else {
          alert("Failed to delete slot: " + res.data.message);
        }
      } catch (err) {
        alert("Something went wrong while deleting the slot.");
      }
    }
  };

  const handleRefresh = () => {
    setSelectedDept("");
    setSelectedDoctor("");
    setDoctorSlots({});
    fetchInitialData();
  };

  const getDepartmentName = (doctorId) => {
    const doctor = doctorList.find((doc) => doc.id === parseInt(doctorId));
    if (!doctor || !doctor.specialist) return "N/A";

    const dept = departments.find((d) => d.department_id === doctor.specialist);
    return dept ? dept.department_name : "N/A";
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">
          Doctor Management
        </h1>
        <button
          onClick={handleRefresh}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer"
          disabled={isLoading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div>
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            <select
              className="w-40 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              disabled={isLoading}
            >
              <option value="">All Departments</option>
              {departments.map((dept, i) => (
                <option key={i} value={dept.department_id}>
                  {dept.department_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700 mb-2">
              Doctor
            </label>
            <select
              className="w-40 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              disabled={isLoading || filteredDoctors.length === 0}
            >
              <option value="">Select Doctor</option>
              {filteredDoctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.doctor_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Table - Shows only selected doctor */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-100 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-gray-600">
                  Profile
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-600">
                  Unique Code
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-600">
                  Name
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-600">
                  Email
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-600">
                  Phone
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-600">
                  Specialization
                </th>
                <th className="px-6 py-3 text-center font-semibold text-gray-600">
                  Actions
                </th>
                <th className="px-6 py-3 text-center font-semibold text-gray-600">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 bg-white">
              {isLoading ? (
                <tr>
                  <td
                    colSpan="8"
                    className="text-center text-gray-500 py-8 text-base"
                  >
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredDoctors.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="text-center text-gray-500 py-8 text-base"
                  >
                    No doctors found.
                  </td>
                </tr>
              ) : (
                filteredDoctors
                  .filter((doc) => doc.id === parseInt(selectedDoctor))
                  .map((doc) => (
                    <React.Fragment key={doc.id}>
                      {/* Doctor Info  */}
                      <tr className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                          <img
                            src={`${img_url}${doc.profile_image}`}
                            alt={doc.doctor_name}
                            className="w-12 h-12 rounded-full object-cover border"
                          />
                        </td>
                        <td className="px-6 py-4">{doc.unique_code}</td>
                        <td className="px-6 py-4 font-medium text-gray-900">
                          {doc.doctor_name}
                        </td>
                        <td className="px-6 py-4 text-gray-500">{doc.email}</td>
                        <td className="px-6 py-4 text-gray-500">
                          {doc.phone_number}
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {doc.sub_specialist}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => {
                              setActiveDoctor(doc);
                              setShowSlotModal(true);
                            }}
                            className="px-3 py-1 rounded-lg text-xs font-semibold bg-green-100 text-green-700 hover:bg-green-200 transition cursor-pointer"
                          >
                            + Create Slot
                          </button>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4 text-center">
                          <span
                            className={`px-3 py-1 text-xs font-semibold rounded-full ${
                              doc.status === 1
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {doc.status === 1 ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>

                      {/* Slots  */}
                      <tr>
                        <td colSpan="8" className="px-6 py-4 bg-gray-50">
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                            {doctorSlots[doc.id] &&
                            doctorSlots[doc.id].length > 0 ? (
                              doctorSlots[doc.id].map((slot) => (
                                <div
                                  key={slot.id}
                                  className="flex items-center justify-between bg-white border rounded-lg px-3 py-2 shadow-sm hover:shadow-md transition"
                                >
                                  <span className="text-xs text-gray-700">
                                    <span className="font-medium">
                                      {slot.date}
                                    </span>{" "}
                                    — {slot.start_time} to {slot.end_time}
                                  </span>
                                  <button
                                    onClick={() =>
                                      handleDeleteSlot(slot.id, doc.id)
                                    }
                                    className="ml-2 text-red-500 hover:text-red-700 text-sm font-bold cursor-pointer"
                                    title="Delete slot"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))
                            ) : (
                              <span className="text-gray-400 text-sm">
                                No slots available
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    </React.Fragment>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Slot  */}
      <DoctorSlotModal
        showSlotModal={showSlotModal}
        setShowSlotModal={setShowSlotModal}
        activeDoctor={activeDoctor}
        user={user}
        setSlotSuccessMessage={setSlotSuccessMessage}
        fetchDoctorSlots={fetchDoctorSlots}
      />

      <AnimatePresence>
        {slotSuccessMessage && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed top-5 right-5 z-50 bg-green-600 text-white px-6 py-3 rounded shadow-lg"
          >
            {slotSuccessMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DoctorsTab;
