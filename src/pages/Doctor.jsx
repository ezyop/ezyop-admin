import { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import { RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  api_url,
  create_booking,
  get_departments,
  get_doctor_times,
  get_doctors,
  get_free_follow,
  get_patients,
  get_time_slots,
  payment_method,
} from "../constants/constant";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import RazorpayButton from "../Components/RazorpayButton";
import FlutterwavePayment from "../Components/FlutterwavePayment";

const Doctorbook = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [slotData, setSlotData] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [selectedSlotInfo, setSelectedSlotInfo] = useState(null);
  const [patients, setPatients] = useState([]);
  const { user, appSettings } = useAuth();
  const [paymentModes, setPaymentModes] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("");
  const [selectedPatientData, setSelectedPatientData] = useState(null);
  const [isFreeFollow, setIsFreeFollow] = useState(0);
  const [doctorTimes, setDoctorTimes] = useState({});
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isLoadingDoctorTimes, setIsLoadingDoctorTimes] = useState(false);
  const [isCheckingFollowUp, setIsCheckingFollowUp] = useState(false);
  const [bookingData, setBookingData] = useState(null);
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);

  const appointmentAmount = user?.appointment_fee;

  const MAX_RETRIES = 3;

  const slotControllerRef = useRef(null);
  const doctorTimesControllerRef = useRef(null);
  const initializedRef = useRef(false);
  const debounceTimerRef = useRef(null);

  const groupOrder = ["Morning", "Afternoon", "Evening"];

  const getFormattedDateTime = (date, time12h) => {
    const [time, modifier] = time12h.split(" ");
    let [hours, minutes] = time.split(":");

    if (modifier === "PM" && hours !== "12") {
      hours = parseInt(hours, 10) + 12;
    } else if (modifier === "AM" && hours === "12") {
      hours = "00";
    }

    const fullDateTime = new Date(`${date}T${hours}:${minutes}:00`);
    return format(fullDateTime, "yyyy-MM-dd HH:mm:ss");
  };

  const abortSlotRequest = () => {
    if (slotControllerRef.current) {
      try {
        slotControllerRef.current.abort();
      } catch (e) {}
      slotControllerRef.current = null;
    }
  };

  const abortDoctorTimesRequest = () => {
    if (doctorTimesControllerRef.current) {
      try {
        doctorTimesControllerRef.current.abort();
      } catch (e) {}
      doctorTimesControllerRef.current = null;
    }
  };

  useEffect(() => {
    if (!user?.id) return;

    if (initializedRef.current) return;

    const fetchInitialData = async () => {
      try {
        // Fetch doctors
        const doctorsRes = await axios.post(`${api_url}${get_doctors}`, {
          receptionist_id: user.id,
          hospital_id: user.hospital_id,
        });

        if (doctorsRes.data.status === 1) {
          const result = doctorsRes.data.result;
          setDoctors(result);
          setFilteredDoctors(result);

          if (result.length > 0) {
            setSelectedDoctor(result[0].id);
          }
        }

        const deptRes = await axios.post(`${api_url}${get_departments}`, {
          receptionist_id: user.id,
        });

        if (deptRes.data.status === 1) {
          setDepartments(deptRes.data.result);
        }

        const patientsRes = await axios.post(`${api_url}${get_patients}`, {
          receptionist_id: user.id,
        });

        if (patientsRes.data.status === 1) {
          setPatients(patientsRes.data.result || []);
        }
      } catch (error) {
        alert("sorry something went wrong");
        if (error.response?.status === 429) {
          alert("Too many requests. Please try again in a moment.");
        }
      } finally {
        initializedRef.current = true;
      }
    };

    fetchInitialData();
  }, [user?.id]);

  useEffect(() => {
    let filtered = doctors;
    if (selectedDept) {
      filtered = filtered.filter(
        (doc) => doc.specialist === parseInt(selectedDept)
      );
    }
    setFilteredDoctors(filtered);

    if (filtered.length > 0) {
      if (
        !selectedDoctor ||
        !filtered.some((doc) => doc.id === parseInt(selectedDoctor))
      ) {
        setSelectedDoctor(filtered[0].id);
      }
    } else {
      setSelectedDoctor("");
    }
  }, [selectedDept, doctors]);

  useEffect(() => {
    if (selectedDoctor) {
      setSlotData({});
      setDoctorTimes({});
    }
  }, [selectedDoctor]);

  // Payment mode
  useEffect(() => {
    const fetchPaymentModes = async () => {
      if (!selectedPatient) {
        setPaymentModes([]);
        return;
      }
      try {
        const res = await axios.post(`${api_url}${payment_method}`, {
          type: 0,
          customer_id: selectedPatient,
        });
        if (res.data.status === 1) {
          const modes = res.data.result?.payment_modes || res.data.result || [];
          setPaymentModes(Array.isArray(modes) ? modes : []);
        } else {
          setPaymentModes([]);
        }
      } catch (error) {
        alert("sorry something went wrong");
        setPaymentModes([]);
      }
    };

    fetchPaymentModes();
  }, [selectedPatient]);

  // Check free follow-up
  useEffect(() => {
    const checkFreeFollowUp = async () => {
      if (!selectedPatient || !selectedSlotInfo?.doctor?.id) {
        setIsFreeFollow(0);
        return;
      }

      setIsCheckingFollowUp(true);
      try {
        const res = await axios.post(`${api_url}${get_free_follow}`, {
          hospital_id: user.hospital_id,
          doctor_id: selectedSlotInfo.doctor.id,
          patient_id: selectedPatient,
        });

        if (res.data.status === 1) {
          const freeFollow = res.data.is_free_follow || 0;
          setIsFreeFollow(freeFollow);

          if (freeFollow === 1) {
            const cashPayment = paymentModes.find(
              (mode) => mode.slug === "cash"
            );
            if (cashPayment) {
              setSelectedMethod(cashPayment.id.toString());
            }
          }
        } else {
          setIsFreeFollow(0);
        }
      } catch (error) {
        alert("sorry something went wrong");
        setIsFreeFollow(0);
      } finally {
        setIsCheckingFollowUp(false);
      }
    };

    checkFreeFollowUp();
  }, [selectedPatient, selectedSlotInfo, user?.hospital_id, paymentModes]);

  // Fetch slots
  const fetchSlotsForDoctor = useCallback(
    async (doctorId, attempt = 0) => {
      if (!user?.hospital_id || !doctorId) return null;

      abortSlotRequest();
      slotControllerRef.current = new AbortController();

      const payload = {
        doctor_id: doctorId,
        hospital_id: user.hospital_id,
        date: selectedDate,
      };

      try {
        setIsLoadingSlots(true);
        const response = await axios.post(
          `${api_url}${get_time_slots}`,
          payload,
          {
            signal: slotControllerRef.current.signal,
          }
        );

        if (response.data.status === 1) {
          return { doctorId, slots: response.data.result };
        }
        return { doctorId, slots: [] };
      } catch (error) {
        if (axios.isCancel?.(error) || error.name === "CanceledError") {
          return null;
        }

        const status = error.response?.status;
        if (status === 429 && attempt < MAX_RETRIES) {
          const backoffMs = Math.pow(2, attempt) * 500;

          await new Promise((r) => setTimeout(r, backoffMs));
          return fetchSlotsForDoctor(doctorId, attempt + 1);
        }

        alert("sorry something went wrong");
        return { doctorId, slots: [] };
      } finally {
        setIsLoadingSlots(false);
      }
    },
    [user?.hospital_id, selectedDate]
  );

  const fetchDoctorTimesForDoctor = useCallback(
    async (doctorId) => {
      if (!user?.hospital_id || !doctorId) return;

      abortDoctorTimesRequest();
      doctorTimesControllerRef.current = new AbortController();

      try {
        setIsLoadingDoctorTimes(true);
        const res = await axios.post(
          `${api_url}${get_doctor_times}`,
          {
            hospital_id: user.hospital_id,
            doctor_id: doctorId,
          },
          { signal: doctorTimesControllerRef.current.signal }
        );

        if (res.data.status === 1) {
          const rawTimes = res.data.result || [];
          const groupedByDate = rawTimes.reduce((acc, time) => {
            if (!acc[time.date]) acc[time.date] = [];
            acc[time.date].push({
              start_time: time.start_time,
              end_time: time.end_time,
            });
            return acc;
          }, {});

          setDoctorTimes((prev) => ({
            ...prev,
            [doctorId]: groupedByDate,
          }));
        }
      } catch (error) {
        if (axios.isCancel?.(error) || error.name === "CanceledError") {
          return;
        }
        alert("sorry something went wrong", error);
      } finally {
        setIsLoadingDoctorTimes(false);
      }
    },
    [user?.hospital_id]
  );

  useEffect(() => {
    if (!selectedDoctor) {
      setSlotData({});
      return;
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(async () => {
      const result = await fetchSlotsForDoctor(selectedDoctor);
      if (result) {
        setSlotData({ [result.doctorId]: result.slots });
      }

      fetchDoctorTimesForDoctor(selectedDoctor);
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [
    selectedDoctor,
    selectedDate,
    refreshTrigger,
    fetchSlotsForDoctor,
    fetchDoctorTimesForDoctor,
  ]);

  const handleDateChange = (e) => setSelectedDate(e.target.value);

  const handleRefresh = () => {
    setSelectedDate(new Date().toISOString().split("T")[0]);
    setSlotData({});
    setDoctorTimes({});
    setRefreshTrigger((prev) => prev + 1);
  };

  const toggleSlot = (doctor, slot) => {
    if (slot.status !== 0) return;

    setSelectedSlotInfo({
      doctor,
      time: slot.value,
      date: selectedDate,
    });

    setShowModal(true);
  };

  const groupedSlots = (slots = []) =>
    groupOrder.reduce((acc, group) => {
      acc[group] = slots.filter((s) => s.group === group);
      return acc;
    }, {});

  const generateDays = () => {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    return [today, tomorrow];
  };

  const isSameDate = (d1, d2) =>
    new Date(d1).toDateString() === new Date(d2).toDateString();

  // Handle form submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const title = formData.get("title");
    const description = formData.get("description");
    const patientId = formData.get("patient_id");

    const selectedPaymentId = formData.get("payment_method");

    const selectedPayment = paymentModes.find(
      (mode) => mode.id.toString() === selectedPaymentId
    );

    const paymentMethod =
      isFreeFollow === 1
        ? paymentModes.find((mode) => mode.slug === "cash")?.id.toString()
        : selectedPaymentId;

    if (!patientId || !paymentMethod || !selectedSlotInfo) {
      alert("Please select patient and payment method.");
      return;
    }

    const patient = patients.find((p) => p.id === parseInt(patientId));
    setSelectedPatientData(patient);

    const bookingPayload = {
      sub_patient_id: patientId,
      doctor_id: selectedSlotInfo.doctor.id,
      start_time: getFormattedDateTime(selectedDate, selectedSlotInfo.time),
      title,
      description,
      payment_mode: paymentMethod,
      receptionist_id: user.id,
      is_free_follow: isFreeFollow,
      total_amount: isFreeFollow === 1 ? 0 : appointmentAmount,
    };

    setBookingData(bookingPayload);

    const paymentSlug = selectedPayment?.slug || "cash";

    if (isFreeFollow === 1 || paymentSlug === "cash") {
      await createBooking(bookingPayload, paymentMethod);
    } else {
      setShowPaymentGateway(true);
      setSelectedMethod(selectedPaymentId);
    }
  };

  const createBooking = async (payload, paymentMethodId) => {
    try {
      const url = `${api_url}${create_booking}`;
      const response = await axios.post(url, payload);

      if (response.data.status === 1) {
        setShowSuccessAlert(true);
        setShowModal(false);
        setShowPaymentGateway(false);
        setRefreshTrigger((prev) => prev + 1);

        setSelectedPatient("");
        setSelectedMethod("");
        setSelectedSlotInfo(null);
        setBookingData(null);

        setTimeout(() => {
          setShowSuccessAlert(false);
        }, 3000);
      } else {
        alert("Booking failed: " + (response.data.message || "Unknown error"));
      }
    } catch (error) {
      alert("An error occurred while booking the appointment.");
    }
  };

  const handlePaymentSuccess = async (paymentData) => {
    if (!bookingData) return;

    try {
      const updatedBookingData = {
        ...bookingData,
        payment_reference: paymentData.paymentId || paymentData.transaction_id,
        payment_status: "success",
      };

      await createBooking(updatedBookingData, bookingData.payment_mode);
    } catch (error) {
      alert("Payment successful but booking failed. Please contact support.");
    }
  };

  const handlePaymentError = (error) => {
    alert("Payment failed. Please try again or choose another payment method.");
    setShowPaymentGateway(false);
  };

  const currentDoctor = doctors.find(
    (doc) => doc.id === parseInt(selectedDoctor)
  );
  const slots = slotData[selectedDoctor] || [];
  const grouped = groupedSlots(slots);

  const getDepartmentName = (doctorId) => {
    if (!doctorId || departments.length === 0) return "N/A";
    const doctor = doctors.find((doc) => doc.id === parseInt(doctorId));
    if (!doctor) return "N/A";
    const dept = departments.find((d) => d.department_id === doctor.specialist);
    return dept ? dept.department_name : "N/A";
  };

  const getPaymentMethodById = (id) => {
    return paymentModes.find((mode) => mode.id.toString() === id.toString());
  };

  const getPaymentSlugById = (id) => {
    const method = getPaymentMethodById(id);
    return method ? method.slug : "cash";
  };

  useEffect(() => {
    return () => {
      abortSlotRequest();
      abortDoctorTimesRequest();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto bg-white shadow rounded-lg p-6">
        {isLoadingSlots && (
          <div className="mb-4 p-2 bg-blue-50 text-blue-600 text-sm rounded flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
            Loading appointment slots...
          </div>
        )}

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
                disabled={filteredDoctors.length === 0}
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

        {/* Date Picker */}
        <div className="w-full max-w-7xl bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="font-medium">
              {new Date(selectedDate).toLocaleDateString("en-GB", {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </div>

            <div className="flex gap-2 justify-center flex-1">
              <div className="flex gap-3 items-center">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  min={new Date().toISOString().split("T")[0]}
                  className="border px-3 py-1 rounded"
                />
              </div>
              {generateDays().map((date, index) => (
                <button
                  key={index}
                  onClick={() =>
                    setSelectedDate(date.toISOString().split("T")[0])
                  }
                  className={`px-4 py-2 text-sm rounded-md border cursor-pointer ${
                    isSameDate(date, selectedDate)
                      ? "bg-blue-600 text-white cursor-pointer"
                      : "border-gray-300 hover:bg-gray-100 cursor-pointer"
                  }`}
                >
                  {isSameDate(date, new Date()) ? "Today" : "Tomorrow"}
                </button>
              ))}
            </div>
            <button
              onClick={handleRefresh}
              className="bg-blue-600 text-white px-4 py-1 rounded flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoadingSlots || !selectedDoctor}
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          {/* Table - Shows only the selected doctor */}
          <div className="mt-5">
            <div className="overflow-auto p-4">
              <table className="min-w-full border border-gray-100 text-sm text-left rounded-lg">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">Doctor</th>
                    <th className="p-2 border">Availability</th>
                    {groupOrder.map((group) => (
                      <th key={group} className="p-2 border text-center">
                        {group}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentDoctor ? (
                    <tr className="border-t">
                      <td className="p-2 border font-bold">
                        <div>
                          <p>Dr. {currentDoctor.doctor_name}</p>
                          <p className="text-sm text-gray-600">
                            {getDepartmentName(currentDoctor.id)}
                          </p>
                        </div>
                      </td>

                      <td className="p-2 border text-gray-600">
                        {doctorTimes[currentDoctor.id] &&
                        doctorTimes[currentDoctor.id][selectedDate] &&
                        doctorTimes[currentDoctor.id][selectedDate].length >
                          0 ? (
                          <>
                            <p className="text-xs font-semibold text-blue-600">
                              Date: {selectedDate}
                            </p>
                            <ul className="text-xs text-gray-700 space-y-1 mt-1">
                              {doctorTimes[currentDoctor.id][selectedDate].map(
                                (slot, idx) => (
                                  <li
                                    key={idx}
                                    className="list-disc list-inside"
                                  >
                                    {slot.start_time} - {slot.end_time}
                                  </li>
                                )
                              )}
                            </ul>
                          </>
                        ) : (
                          <p className="text-xs text-gray-400">
                            No slots for {selectedDate}
                          </p>
                        )}
                      </td>

                      {groupOrder.map((group) => (
                        <td
                          key={group}
                          className="p-2 border text-center align-top"
                        >
                          <div className="grid grid-cols-2 gap-1 justify-center">
                            {grouped[group]?.length > 0 ? (
                              grouped[group].map((slot) => {
                                const isAvailable = slot.status === 0;
                                const slotKey = `${currentDoctor.id}-${selectedDate}-${slot.value}-${group}`;

                                const handleClick = () => {
                                  if (isAvailable)
                                    toggleSlot(currentDoctor, slot);
                                };

                                return (
                                  <div
                                    key={slotKey}
                                    title={`${
                                      isAvailable ? "Available" : "Unavailable"
                                    } - ${slot.key}`}
                                    onClick={handleClick}
                                    className={`text-[10px] leading-tight px-1.5 py-1 rounded-sm border text-gray-500 text-center whitespace-nowrap cursor-${
                                      isAvailable ? "pointer" : "not-allowed"
                                    }
                                      ${
                                        isAvailable
                                          ? "bg-green-300 hover:bg-green-400"
                                          : "bg-gray-400"
                                      }
                                    `}
                                  >
                                    <div className="text-[8px] leading-tight">
                                      {slot.key}
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <span className="text-gray-400 text-xs">-</span>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ) : (
                    <tr>
                      <td
                        colSpan={groupOrder.length + 2}
                        className="p-4 text-center text-gray-500"
                      >
                        {filteredDoctors.length === 0
                          ? "No doctors found matching your criteria"
                          : "Please select a doctor from the dropdown above"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Booking Modal */}
      {showModal && selectedSlotInfo && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 transition duration-300">
          <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-lg relative animate-fade-in">
            <button
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl cursor-pointer"
              onClick={() => {
                setShowModal(false);
                setShowPaymentGateway(false);
                setSelectedPatient("");
                setSelectedMethod("");
                setSelectedSlotInfo(null);
              }}
              title="Close"
            >
              &times;
            </button>

            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Book Appointment
            </h2>

            <div className="text-sm text-gray-600 mb-6 space-y-1">
              <p>
                <strong>Doctor:</strong> {selectedSlotInfo.doctor.doctor_name}
              </p>
              <p>
                <strong>Date:</strong>{" "}
                {new Date(selectedSlotInfo.date).toDateString()}
              </p>
              <p>
                <strong>Time:</strong> {selectedSlotInfo.time}
              </p>
              <p>
                <strong>Fee:</strong>
                {isFreeFollow === 1 ? (
                  <span className="text-green-600 ml-2">FREE (Follow-up)</span>
                ) : (
                  <span className="ml-2">
                    {appSettings.default_currency}
                    {appointmentAmount}
                  </span>
                )}
              </p>
            </div>

            {showPaymentGateway ? (
              <div className="payment-gateway-section">
                <div className="mb-4">
                  <h3 className="text-lg font-medium text-gray-700 mb-2">
                    Complete Payment
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Please complete the payment to confirm your appointment
                  </p>
                </div>

                {getPaymentSlugById(selectedMethod) === "razorpay" && (
                  <div className="mb-4">
                    <RazorpayButton
                      amount={appointmentAmount}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                      selectedCustomer={selectedPatientData}
                      appointmentDetails={selectedSlotInfo}
                    />
                    <button
                      onClick={() => setShowPaymentGateway(false)}
                      className="w-full mt-3 bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-md hover:bg-gray-300 transition cursor-pointer"
                    >
                      Change Payment Method
                    </button>
                  </div>
                )}

                {getPaymentSlugById(selectedMethod) === "flutterwave" && (
                  <div className="mb-4">
                    <FlutterwavePayment
                      amount={appointmentAmount}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                      selectedCustomer={selectedPatientData}
                      appointmentDetails={selectedSlotInfo}
                    />
                    <button
                      onClick={() => setShowPaymentGateway(false)}
                      className="w-full mt-3 bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-md hover:bg-gray-300 transition cursor-pointer"
                    >
                      Change Payment Method
                    </button>
                  </div>
                )}

                {/* For other external payment methods */}
                {!["cash", "razorpay", "flutterwave"].includes(
                  getPaymentSlugById(selectedMethod)
                ) && (
                  <div className="text-center p-4 border rounded-lg bg-yellow-50">
                    <p className="text-yellow-700">
                      This payment method is not yet integrated. Please choose a
                      different method.
                    </p>
                    <button
                      onClick={() => setShowPaymentGateway(false)}
                      className="mt-3 bg-blue-600 text-white font-medium py-2 px-4 rounded-md hover:bg-blue-700 transition cursor-pointer"
                    >
                      Choose Different Method
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleFormSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    name="title"
                    placeholder="e.g. General Consultation"
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    placeholder="Brief reason for visit"
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    rows="3"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select Patient
                  </label>
                  <select
                    name="patient_id"
                    value={selectedPatient}
                    onChange={(e) => setSelectedPatient(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="">-- Choose Patient --</option>
                    {patients.map((pat) => (
                      <option key={pat.id} value={pat.id}>
                        {pat.patient_name} ({pat.phone_number})
                      </option>
                    ))}
                  </select>
                  {isCheckingFollowUp && (
                    <p className="text-xs text-blue-600 mt-1">
                      Checking follow-up status...
                    </p>
                  )}
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    name="payment_method"
                    value={selectedMethod}
                    onChange={(e) => setSelectedMethod(e.target.value)}
                    required
                    disabled={isCheckingFollowUp || isFreeFollow === 1}
                    className={`w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                      isFreeFollow === 1 ? "bg-gray-100" : ""
                    }`}
                  >
                    <option value="">-- Choose Method --</option>
                    {Array.isArray(paymentModes) &&
                      paymentModes
                        .filter((mode) => mode.status === 1)
                        .map((mode) => (
                          <option key={mode.id} value={mode.id}>
                            {mode.payment_name}
                            {mode.slug === "cash" &&
                              isFreeFollow === 1 &&
                              " (Free Follow-up)"}
                          </option>
                        ))}
                  </select>

                  {isFreeFollow === 1 && (
                    <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-md">
                      <p className="text-sm text-green-700">
                        ✓ This is a free follow-up appointment. Payment method
                        automatically set to Cash.
                      </p>
                      <input
                        type="hidden"
                        name="payment_method"
                        value={
                          paymentModes.find((mode) => mode.slug === "cash")
                            ?.id || "1"
                        }
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isCheckingFollowUp}
                  className={`w-full font-medium py-2 px-4 rounded-md transition cursor-pointer ${
                    isCheckingFollowUp
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                  }`}
                >
                  {isCheckingFollowUp ? "Processing..." : "Continue to Payment"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Success Alert */}
      <AnimatePresence>
        {showSuccessAlert && (
          <motion.div
            key="success-alert"
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed top-5 right-5 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              ></path>
            </svg>
            Appointment booked successfully!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Doctorbook;
