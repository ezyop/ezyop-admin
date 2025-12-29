import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  api_url,
  create_booking,
  get_doctors,
  get_free_follow,
  get_patients,
  get_time_slots,
  payment_method,
} from "../../constants/constant";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import RazorpayButton from "../../Components/RazorpayButton";
import FlutterwavePayment from "../../Components/FlutterwavePayment";

const AppointmentModal = ({ showModal, setShowModal, fetchAppointments }) => {
  const { user, appSettings } = useAuth();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [paymentModes, setPaymentModes] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedPaymentModeId, setSelectedPaymentModeId] = useState("");
  const [isFreeFollow, setIsFreeFollow] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);

  const appointmentAmount = user?.fee_settings?.appointment_fee || 100;

  const fetchPatients = async () => {
    try {
      const response = await axios.post(
        `${api_url}${get_patients}`,
        { receptionist_id: user.id },
        { headers: { "Content-Type": "application/json" } }
      );

      if (response.data.status === 1) {
        setPatients(response.data.result || []);
      }
    } catch (err) {}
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

  const fetchTimeSlots = async (doctorId, date) => {
    if (!doctorId || !date) {
      setTimeSlots([]);
      return;
    }

    try {
      const formattedDate =
        date instanceof Date ? date.toISOString().split("T")[0] : date;

      const res = await fetch(`${api_url}${get_time_slots}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctor_id: doctorId,
          date: formattedDate,
          hospital_id: user.hospital_id,
        }),
      });

      const data = await res.json();
      if (data.status === 1 && Array.isArray(data.result)) {
        const availableSlots = data.result.filter((slot) => slot.status === 0);
        setTimeSlots(availableSlots);
      } else {
        setTimeSlots([]);
      }
    } catch {
      setTimeSlots([]);
    }
  };

  const checkFollowUpStatus = async (patientId, doctorId) => {
    if (!user?.hospital_id || !patientId || !doctorId) {
      setIsFreeFollow(0);
      return;
    }

    try {
      const res = await axios.post(`${api_url}${get_free_follow}`, {
        hospital_id: user.hospital_id,
        doctor_id: doctorId,
        patient_id: patientId,
      });

      if (res.data.status === 1) {
        const freeFollow = res.data.is_free_follow || 0;
        setIsFreeFollow(freeFollow);

        if (freeFollow === 1) {
          const cashPayment = paymentModes.find((mode) => mode.slug === "cash");
          if (cashPayment) {
            setSelectedPaymentModeId(cashPayment.id.toString());
          } else {
            setSelectedPaymentModeId("1");
          }
        }
      } else {
        setIsFreeFollow(0);
      }
    } catch (error) {
      setIsFreeFollow(0);
    }
  };

  useEffect(() => {
    if (showModal) {
      fetchPatients();
      fetchDoctors();
    }
  }, [showModal]);

  useEffect(() => {
    if (selectedPatientId && selectedDoctorId) {
      checkFollowUpStatus(selectedPatientId, selectedDoctorId);
    } else {
      setIsFreeFollow(0);
    }
  }, [selectedPatientId, selectedDoctorId]);

  useEffect(() => {
    if (selectedDoctorId && selectedDate) {
      fetchTimeSlots(selectedDoctorId, selectedDate);
    }
  }, [selectedDoctorId, selectedDate]);

  useEffect(() => {
    if (!selectedPatientId) {
      setPaymentModes([]);
      setIsFreeFollow(0);
      return;
    }

    (async () => {
      try {
        const res = await fetch(`${api_url}${payment_method}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: 0,
            customer_id: selectedPatientId,
          }),
        });
        const data = await res.json();
        if (data.status === 1 && data.result?.payment_modes) {
          setPaymentModes(data.result.payment_modes);
        } else {
          setPaymentModes([]);
        }
      } catch (err) {
        setPaymentModes([]);
      }
    })();
  }, [selectedPatientId]);

  const getPaymentMethodById = (id) => {
    return paymentModes.find((mode) => mode.id.toString() === id.toString());
  };

  const getPaymentSlugById = (id) => {
    const method = getPaymentMethodById(id);
    return method ? method.slug : "cash";
  };

  const handleScheduleAppointment = async () => {
    if (
      !selectedPatientId ||
      !selectedDoctorId ||
      !selectedDate ||
      !selectedTime ||
      !title
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    let paymentModeId;
    if (isFreeFollow === 1) {
      const cashPayment = paymentModes.find((mode) => mode.slug === "cash");
      paymentModeId = cashPayment ? cashPayment.id.toString() : "1";
    } else {
      if (!selectedPaymentModeId) {
        setError("Please select a payment method.");
        return;
      }
      paymentModeId = selectedPaymentModeId;
    }

    const selectedPayment = getPaymentMethodById(paymentModeId);
    const paymentSlug = selectedPayment?.slug || "cash";

    const formattedDate = selectedDate.toISOString().split("T")[0];
    const start_time = `${formattedDate} ${selectedTime}`;

    const payload = {
      sub_patient_id: selectedPatientId,
      doctor_id: selectedDoctorId,
      start_time,
      title,
      description,
      payment_mode: paymentModeId,
      receptionist_id: user.id,
      is_free_follow: isFreeFollow,
      total_amount: isFreeFollow === 1 ? 0 : appointmentAmount,
    };

    if (isFreeFollow === 1 || paymentSlug === "cash") {
      await createBooking(payload, paymentModeId);
    } else {
      setShowPaymentGateway(true);
    }
  };

  const createBooking = async (payload, paymentMethodId) => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${api_url}${create_booking}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.status === 1) {
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
        }, 1500);

        setSelectedPatientId("");
        setSelectedDoctorId("");
        setSelectedDate(new Date());
        setSelectedTime("");
        setTitle("");
        setDescription("");
        setSelectedPaymentModeId("");
        setIsFreeFollow(0);
        setShowPaymentGateway(false);

        setShowModal(false);
        fetchAppointments();

        setTimeout(() => {
          fetchTimeSlots(selectedDoctorId, selectedDate);
        }, 1000);
      } else {
        setError(data.message || "Failed to schedule appointment");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (paymentData) => {
    const formattedDate = selectedDate.toISOString().split("T")[0];
    const start_time = `${formattedDate} ${selectedTime}`;

    const payload = {
      sub_patient_id: selectedPatientId,
      doctor_id: selectedDoctorId,
      start_time,
      title,
      description,
      payment_mode: selectedPaymentModeId,
      receptionist_id: user.id,
      is_free_follow: isFreeFollow,
      total_amount: appointmentAmount,
      payment_reference: paymentData.paymentId || paymentData.transaction_id,
      payment_status: "success",
    };

    await createBooking(payload, selectedPaymentModeId);
  };

  const handlePaymentError = (error) => {
    alert("Payment failed. Please try again or choose another payment method.");
    setShowPaymentGateway(false);
  };

  if (!showModal) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center overflow-y-auto">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800">
                {showPaymentGateway
                  ? "Complete Payment"
                  : "Schedule New Appointment"}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setShowPaymentGateway(false);
                }}
                className="text-gray-400 hover:text-gray-600 cursor-pointer !rounded-button whitespace-nowrap cursor-pointer"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
          </div>
          <div className="p-6">
            {showPaymentGateway ? (
              <div className="payment-gateway-section">
                {/* Payment Gateway  */}
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-lg font-medium text-gray-700 mb-2">
                    Appointment Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Patient:</span>
                      <span className="ml-2 font-medium">
                        {
                          patients.find(
                            (p) => p.id === parseInt(selectedPatientId)
                          )?.patient_name
                        }
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Doctor:</span>
                      <span className="ml-2 font-medium">
                        {
                          doctors.find(
                            (d) => d.id === parseInt(selectedDoctorId)
                          )?.doctor_name
                        }
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Date:</span>
                      <span className="ml-2 font-medium">
                        {selectedDate instanceof Date
                          ? selectedDate.toLocaleDateString()
                          : ""}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Time:</span>
                      <span className="ml-2 font-medium">{selectedTime}</span>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total Amount:</span>
                      <span className="text-xl font-bold text-blue-600">
                        {appSettings.default_currency}
                        {appointmentAmount}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Payment Gateway  */}
                {getPaymentSlugById(selectedPaymentModeId) === "razorpay" && (
                  <div className="mb-4">
                    <RazorpayButton
                      amount={appointmentAmount}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                      selectedCustomer={patients.find(
                        (p) => p.id === parseInt(selectedPatientId)
                      )}
                      appointmentDetails={{
                        doctor: doctors.find(
                          (d) => d.id === parseInt(selectedDoctorId)
                        ),
                        time: selectedTime,
                        date: selectedDate,
                      }}
                    />
                    <button
                      onClick={() => setShowPaymentGateway(false)}
                      className="w-full mt-3 bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-md hover:bg-gray-300 transition cursor-pointer"
                    >
                      Change Payment Method
                    </button>
                  </div>
                )}

                {getPaymentSlugById(selectedPaymentModeId) ===
                  "flutterwave" && (
                  <div className="mb-4">
                    <FlutterwavePayment
                      amount={appointmentAmount}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                      selectedCustomer={patients.find(
                        (p) => p.id === parseInt(selectedPatientId)
                      )}
                      appointmentDetails={{
                        doctor: doctors.find(
                          (d) => d.id === parseInt(selectedDoctorId)
                        ),
                        time: selectedTime,
                        date: selectedDate,
                      }}
                    />
                    <button
                      onClick={() => setShowPaymentGateway(false)}
                      className="w-full mt-3 bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-md hover:bg-gray-300 transition cursor-pointer"
                    >
                      Change Payment Method
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Free Follow-up Status  */}
                {isFreeFollow === 1 && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center">
                      <i className="fas fa-check-circle text-green-600 mr-2"></i>
                      <span className="text-green-700 font-medium">
                        Free Follow-up Available!
                      </span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Patient Name *
                    </label>
                    <div className="relative">
                      <select
                        value={selectedPatientId}
                        onChange={(e) => {
                          setSelectedPatientId(e.target.value);
                        }}
                        className="w-full pl-10 pr-4 py-2 rounded-lg border bg-white"
                      >
                        <option value="">Select Patient</option>
                        {patients.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.patient_name} ({p.phone_number})
                          </option>
                        ))}
                      </select>
                      <i className="fas fa-user absolute left-3 top-2.5 text-gray-400"></i>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Doctor Name *
                    </label>
                    <div className="relative">
                      <select
                        value={selectedDoctorId}
                        onChange={(e) => {
                          setSelectedDoctorId(e.target.value);
                        }}
                        className="w-full pl-10 pr-4 py-2 rounded-lg border bg-white"
                      >
                        <option value="">Select Doctor</option>
                        {doctors.map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.doctor_name} ({doc.id})
                          </option>
                        ))}
                      </select>
                      <i className="fas fa-user-md absolute left-3 top-2.5 text-gray-400"></i>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date *
                    </label>
                    <input
                      type="date"
                      value={
                        selectedDate instanceof Date && !isNaN(selectedDate)
                          ? selectedDate.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        setSelectedDate(new Date(e.target.value))
                      }
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <div className="col-span-1 md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Time Slot *
                      </label>
                      <div className="relative">
                        <select
                          value={selectedTime}
                          onChange={(e) => setSelectedTime(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 rounded-lg border bg-white"
                        >
                          <option value="">Select Time Slot</option>
                          {timeSlots.map((slot, idx) => (
                            <option key={idx} value={slot.value}>
                              {slot.key}
                            </option>
                          ))}
                        </select>
                        <i className="fas fa-clock absolute left-3 top-2.5 text-gray-400"></i>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Appointment title"
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Additional notes..."
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>

                {/* Payment Mode  */}
                {isFreeFollow === 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Payment Mode *
                    </label>
                    <div className="relative">
                      <select
                        value={selectedPaymentModeId}
                        onChange={(e) =>
                          setSelectedPaymentModeId(e.target.value)
                        }
                        className="w-full pl-10 pr-4 py-2 rounded-lg border bg-white"
                      >
                        <option value="">Select Payment Mode</option>
                        {paymentModes.map((mode) => (
                          <option key={mode.id} value={mode.id}>
                            {mode.payment_name}
                          </option>
                        ))}
                      </select>
                      <i className="fas fa-credit-card absolute left-3 top-2.5 text-gray-400"></i>
                    </div>
                  </div>
                )}

                {error && <p className="text-red-500 text-sm mt-1">{error}</p>}

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setIsFreeFollow(0);
                      setShowPaymentGateway(false);
                    }}
                    className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 cursor-pointer !rounded-button whitespace-nowrap cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleScheduleAppointment}
                    disabled={loading}
                    className={`px-4 py-2 text-white rounded hover:bg-indigo-700 cursor-pointer ${
                      isFreeFollow === 1
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-indigo-600 hover:bg-indigo-700"
                    } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {loading
                      ? "Processing..."
                      : isFreeFollow === 1
                      ? "Schedule Free Follow-up"
                      : "Schedule Appointment"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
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
    </>
  );
};

export default AppointmentModal;
