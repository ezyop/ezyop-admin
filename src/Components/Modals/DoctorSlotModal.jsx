import { useState, useEffect } from "react";
import {
  api_url,
  receptionist_create_doctor_time,
  receptionist_get_time_slots,
} from "../../constants/constant";
import axios from "axios";

const DoctorSlotModal = ({
  showSlotModal,
  setShowSlotModal,
  activeDoctor,
  user,
  setSlotSuccessMessage,
  fetchDoctorSlots,
}) => {
  const [slotDate, setSlotDate] = useState(new Date());
  const [selectedStartTime, setSelectedStartTime] = useState("");
  const [selectedEndTime, setSelectedEndTime] = useState("");
  const [availableDoctorSlots, setAvailableDoctorSlots] = useState([]);

  const convertTo24HourFormat = (time) => {
    const [hour, minute, modifier] = time.split(/[:\s]/);
    let hours = parseInt(hour, 10);
    const minutes = minute;

    if (modifier === "PM" && hours !== 12) {
      hours += 12;
    } else if (modifier === "AM" && hours === 12) {
      hours = 0;
    }

    return `${hours.toString().padStart(2, "0")}:${minutes}:00`;
  };

  const fetchAvailableDoctorSlots = async () => {
    if (!showSlotModal || !activeDoctor?.id || !slotDate) return;

    try {
      const payload = {
        date:
          slotDate instanceof Date
            ? slotDate.toISOString().split("T")[0]
            : slotDate,
        hospital_id: user.hospital_id,
      };

      const res = await axios.post(
        `${api_url}${receptionist_get_time_slots}`,
        payload
      );

      if (res.data?.success && Array.isArray(res.data.slots)) {
        setAvailableDoctorSlots(res.data.slots);
      } else {
        setAvailableDoctorSlots([]);
      }
    } catch (err) {
      alert("Sorry, something went wrong.");
      setAvailableDoctorSlots([]);
    }
  };

  useEffect(() => {
    if (showSlotModal && activeDoctor) {
      fetchAvailableDoctorSlots();
    }
  }, [slotDate, showSlotModal, activeDoctor]);

  const handleCreateSlot = async () => {
    try {
      const startTime24 = convertTo24HourFormat(selectedStartTime);
      const endTime24 = convertTo24HourFormat(selectedEndTime);

      const payload = {
        doctor_id: activeDoctor.id,
        hospital_id: user.hospital_id,
        date: slotDate.toISOString().split("T")[0],
        start_time: startTime24,
        end_time: endTime24,
      };

      const res = await fetch(`${api_url}${receptionist_create_doctor_time}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (result.status === 1) {
        setSlotSuccessMessage("Slot created successfully!");
        setTimeout(() => setSlotSuccessMessage(""), 3000);

        setSelectedStartTime("");
        setSelectedEndTime("");
        setSlotDate(new Date());
        setShowSlotModal(false);

        fetchDoctorSlots(activeDoctor.id);
      } else if (result.status === 0 && result.message) {
        alert(result.message);
      } else {
        alert("Failed to create slot.");
      }
    } catch (error) {
      alert("Something went wrong!");
    }
  };

  if (!showSlotModal || !activeDoctor) return null;

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center overflow-y-auto">
      <div className="bg-white rounded-lg p-6 max-w-md w-full relative">
        <h2 className="text-lg font-bold mb-4">
          Create Slot Time for {activeDoctor.doctor_name}
        </h2>

        {/* Date Picker */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date *
          </label>
          <input
            type="date"
            value={
              slotDate instanceof Date && !isNaN(slotDate)
                ? slotDate.toISOString().split("T")[0]
                : ""
            }
            onChange={(e) => {
              const newDate = new Date(e.target.value);
              if (!isNaN(newDate)) {
                setSlotDate(newDate);
                setSelectedStartTime("");
                setSelectedEndTime("");
              }
            }}
            min={new Date().toISOString().split("T")[0]}
            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Start Time */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Time Slot *
          </label>
          <select
            value={selectedStartTime}
            onChange={(e) => {
              setSelectedStartTime(e.target.value);
              setSelectedEndTime("");
            }}
            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Time Slot</option>
            {availableDoctorSlots.map((slot, idx) => (
              <option key={idx} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        {/* End Time */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Time Slot *
          </label>
          <select
            value={selectedEndTime}
            onChange={(e) => setSelectedEndTime(e.target.value)}
            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={!selectedStartTime}
          >
            <option value="">Select Time Slot</option>
            {availableDoctorSlots
              .filter((slot) => slot !== selectedStartTime)
              .map((slot, idx) => (
                <option key={idx} value={slot}>
                  {slot}
                </option>
              ))}
          </select>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={() => {
              setShowSlotModal(false);
              setSlotDate(new Date());
              setSelectedStartTime("");
              setSelectedEndTime("");
            }}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded cursor-pointer"
          >
            Cancel
          </button>

          <button
            disabled={!selectedStartTime || !selectedEndTime || !slotDate}
            onClick={handleCreateSlot}
            className={`px-4 py-2 text-white rounded cursor-pointer ${
              !selectedStartTime || !selectedEndTime || !slotDate
                ? "bg-green-300 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            Create
          </button>
        </div>

        {/* Close Icon */}
        <button
          onClick={() => setShowSlotModal(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-xl cursor-pointer"
        >
          &times;
        </button>
      </div>
    </div>
  );
};

export default DoctorSlotModal;
