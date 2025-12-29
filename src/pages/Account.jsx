import { useState, useEffect, useRef, useMemo } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import profileimg from "../assets/img/profile.webp";
import {
  api_url,
  emr_get_customer,
  get_emr_data,
  img_url,
} from "../constants/constant";

const PatientList = ({ patients, onSelect }) => (
  <div className="space-y-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Patient List</h2>
    {patients.length === 0 ? (
      <p className="text-gray-500">No patients found.</p>
    ) : (
      patients.map((p) => (
        <div
          key={p.id}
          className="bg-white shadow rounded-lg p-4 flex items-center justify-between"
        >
          <div>
            <p className="font-semibold"># {p.id}</p>
            <p className="font-semibold">
              {p.customer_name || p.customer_name}
            </p>
            <p className="text-sm text-gray-600">
              {p.gender === 1 ? "Male" : p.gender === 2 ? "Female" : "Other"},{" "}
              {p.age} yrs
            </p>
          </div>
          <button
            onClick={() => onSelect(p.id)}
            className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 text-sm cursor-pointer"
          >
            View Details
          </button>
        </div>
      ))
    )}
  </div>
);
const PatientOverview = ({ patient, onBack }) => {
  const PAGE_SIZE = 5;
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedConsultationId, setSelectedConsultationId] = useState(null);
  const { appSettings } = useAuth();
  if (!patient || !patient.customer) {
    return <div>No patient data available.</div>;
  }

  const {
    customer,
    appointments,
    consultations = [],
    laborders,
    pharmacyorders,
  } = patient;
  const sortedAppointments = [...appointments].sort((a, b) => b.id - a.id);

  const totalPages = Math.ceil(sortedAppointments.length / PAGE_SIZE);
  const paginatedAppointments = sortedAppointments.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "N/A";
    const date = new Date(`1970-01-01T${timeStr}Z`);
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getFrequency = (item) => {
    const times = [];
    if (item.morning) times.push("Morning");
    if (item.afternoon) times.push("Afternoon");
    if (item.evening) times.push("Evening");
    if (item.night) times.push("Night");
    return times.join(", ") || "N/A";
  };

  const handleViewPrescription = (id) => {
    setSelectedConsultationId((prev) => (prev === id ? null : id));
  };
  const selectedConsultation = consultations.find(
    (c) => c.id === selectedConsultationId
  );

  const sortedConsultations = useMemo(() => {
    return [...consultations].sort((a, b) => b.id - a.id);
  }, [consultations]);
  const totalConsultationPages = Math.ceil(
    sortedConsultations.length / PAGE_SIZE
  );
  const pagedConsultations = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return sortedConsultations.slice(start, start + PAGE_SIZE);
  }, [sortedConsultations, currentPage]);
  const ordersPerPage = 5;

  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = laborders.slice(indexOfFirstOrder, indexOfLastOrder);

  const totalLabPages = Math.ceil(laborders.length / ordersPerPage);

  const pageNumbers = [];
  for (let i = 1; i <= totalLabPages; i++) {
    pageNumbers.push(i);
  }

  const perPage = 5;

  const sortedOrders = useMemo(() => {
    return [...pharmacyorders].sort((a, b) => b.id - a.id);
  }, [pharmacyorders]);

  const totalPharmacyPages = Math.ceil(sortedOrders.length / perPage);

  const currentPharmacyOrders = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return sortedOrders.slice(start, start + perPage);
  }, [sortedOrders, currentPage]);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPharmacyPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded hover:bg-gray-200 cursor-pointer"
      >
        ← Back to List
      </button>

      {/* Top Info */}
      <div className="bg-white shadow rounded-xl p-6 flex flex-col md:flex-row gap-6">
        {/* Profile Image */}
        <div className="w-full md:w-1/3">
          <img
            src={
              customer.profile_picture
                ? `${img_url}${customer.profile_picture}`
                : profileimg
            }
            alt="Patient"
            className="rounded-xl w-full h-80 object-contain"
          />
        </div>

        {/* Patient Info */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-700">
          <div>
            <h3 className="text-gray-500 text-sm">Name</h3>
            <p className="font-semibold">{customer.customer_name}</p>
          </div>
          <div>
            <h3 className="text-gray-500 text-sm">Age</h3>
            <p className="font-semibold">{customer.age}</p>
          </div>
          <div>
            <h3 className="text-gray-500 text-sm">Gender</h3>
            <p className="font-semibold">
              {customer.gender === 1
                ? "Male"
                : customer.gender === 2
                ? "Female"
                : "Other"}
            </p>
          </div>
          <div>
            <h3 className="text-gray-500 text-sm">Weight</h3>
            <p className="font-semibold">{customer.weight || "N/A"}</p>
          </div>
          <div>
            <h3 className="text-gray-500 text-sm">Contact</h3>
            <p className="font-semibold">{customer.phone_with_code}</p>
          </div>
          <div>
            <h3 className="text-gray-500 text-sm">Email</h3>
            <p className="font-semibold">{customer.email || "N/A"}</p>
          </div>
          <div>
            <h3 className="text-gray-500 text-sm">Blood Group</h3>
            <p className="font-semibold">{customer.blood_group || "N/A"}</p>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {/* Title */}
        <h2 className="text-xl font-bold text-gray-800 ">
          Appointment & OP Records
        </h2>

        <div className="space-y-8 p-4">
          <div>
            {/* OP Records Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden mt-8">
              <div className="px-6 py-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">
                  OP Records
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Id
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Doctor Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Patient Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Title
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedAppointments &&
                    paginatedAppointments.length > 0 ? (
                      paginatedAppointments.map((appt) => (
                        <tr key={appt.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              {appt.id || "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              {appt.doctor_name || "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              {appt.patient_name || "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {formatDate(appt.date)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatTime(appt.time)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              {appt.title || "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900">
                              {appt.description || "N/A"}
                            </div>
                            {appt.notes && (
                              <div className="text-xs text-gray-500 mt-1">
                                Notes: {appt.notes}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {appSettings.default_currency}
                            {appt.total_amount?.toFixed(2) || "0.00"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500"
                        >
                          No OP records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination controls */}
              <div className="px-6 py-3 bg-gray-50 flex justify-between items-center">
                <button
                  className={`px-3 py-1 rounded border border-gray-300 text-sm font-medium cursor-pointer ${
                    currentPage === 1
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-gray-200"
                  }`}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <div className="text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </div>
                <button
                  className={`px-3 py-1 rounded border border-gray-300 text-sm font-medium cursor-pointer ${
                    currentPage === totalPages
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-gray-200"
                  }`}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* consultation records */}
          <div>
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-6">
              <div className="px-4 py-3 border-b">
                <h3 className="font-medium text-gray-800">
                  Consultation History
                </h3>
              </div>

              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                      ID
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                      Date
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                      Patient Name
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                      Doctor Name
                    </th>

                    <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {pagedConsultations.map((consult) => (
                    <tr key={consult.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {consult.id}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {consult.date}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {consult.patient_name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {consult.doctor_name}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleViewPrescription(consult.id)}
                          className="text-blue-600 hover:underline text-sm cursor-pointer"
                        >
                          {selectedConsultationId === consult.id
                            ? "Hide Prescription"
                            : "View Prescription"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination Controls */}
              <div className="flex justify-between items-center px-4 py-2 border-t">
                <button
                  className="px-3 py-1 rounded border border-gray-300 text-gray-700 disabled:opacity-50 cursor-pointer"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalConsultationPages}
                </span>
                <button
                  className="px-3 py-1 rounded border border-gray-300 text-gray-700 disabled:opacity-50 cursor-pointer"
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(p + 1, totalConsultationPages)
                    )
                  }
                  disabled={currentPage === totalConsultationPages}
                >
                  Next
                </button>
              </div>
            </div>

            {/* Modal Overlay for Prescription Details */}
            {selectedConsultation && (
              <div
                className="fixed inset-0 flex justify-center items-start pt-20 z-50 backdrop-blur-sm"
                onClick={() => setSelectedConsultationId(null)}
              >
                <div
                  className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[80vh] overflow-y-auto p-6 relative"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-xl font-bold cursor-pointer"
                    onClick={() => setSelectedConsultationId(null)}
                    aria-label="Close modal"
                  >
                    ×
                  </button>

                  <h3 className="text-lg font-semibold mb-4 text-gray-900">
                    Prescription Details for Consultation #
                    {selectedConsultation.id}
                  </h3>

                  {selectedConsultation.prescriptions?.length > 0 ? (
                    selectedConsultation.prescriptions.map((prescription) => (
                      <div
                        key={prescription.id}
                        className="mb-6 border p-4 rounded shadow-sm"
                      >
                        <p>
                          <strong>Subjective Information:</strong>{" "}
                          {prescription.subjective_information || "N/A"}
                        </p>
                        <p>
                          <strong>Objective Information:</strong>{" "}
                          {prescription.objective_information || "N/A"}
                        </p>
                        <p>
                          <strong>Assessment:</strong>{" "}
                          {prescription.assessment || "N/A"}
                        </p>
                        <p>
                          <strong>Plan:</strong> {prescription.plan || "N/A"}
                        </p>
                        <p>
                          <strong>Doctor Notes:</strong>{" "}
                          {prescription.doctor_notes || "N/A"}
                        </p>
                        <p>
                          <strong>Date:</strong> {prescription.date || "N/A"}
                        </p>

                        <h4 className="font-semibold mt-4 mb-2">
                          Medications:
                        </h4>
                        <ul className="list-disc list-inside space-y-2">
                          {prescription.items.map((item) => (
                            <li key={item.id} className="border rounded p-3">
                              <div>
                                <strong>Name:</strong> {item.medicine_name}
                              </div>
                              <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-700">
                                {item.morning > 0 && (
                                  <div>
                                    <strong>Morning:</strong> {item.morning}
                                  </div>
                                )}
                                {item.afternoon > 0 && (
                                  <div>
                                    <strong>Afternoon:</strong> {item.afternoon}
                                  </div>
                                )}
                                {item.evening > 0 && (
                                  <div>
                                    <strong>Evening:</strong> {item.evening}
                                  </div>
                                )}
                                {item.night > 0 && (
                                  <div>
                                    <strong>Night:</strong> {item.night}
                                  </div>
                                )}
                                {item.morning === 0 &&
                                  item.afternoon === 0 &&
                                  item.evening === 0 &&
                                  item.night === 0 && (
                                    <div>No doses specified</div>
                                  )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))
                  ) : (
                    <p>No prescriptions found for this consultation.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Lab Tests Table - Static */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Lab Test Details
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Lab Name
                    </th>
                    <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Patient Name
                    </th>
                    <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Item Name(s) & Price
                    </th>
                    <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Ordered Date
                    </th>
                    <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">
                      Results
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {currentOrders.map((order) => {
                    let items = [];
                    try {
                      items = JSON.parse(order.items);
                    } catch {
                      items = [];
                    }

                    const itemDetails = items
                      .map(
                        (i) =>
                          `${i.item_name} ${appSettings.default_currency}(${i.price})`
                      )
                      .join(", ");

                    return (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">{order.id}</td>
                        <td className="px-6 py-4">{order.lab_name}</td>
                        <td className="px-6 py-4">{order.patient_name}</td>
                        <td className="px-6 py-4 whitespace-pre-wrap">
                          {itemDetails || "N/A"}
                        </td>
                        <td className="px-6 py-4">
                          {new Date(order.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          {order.reports ? (
                            <>
                              <a
                                href={`${img_url}${order.reports}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline mr-2"
                              >
                                View Results
                              </a>
                            </>
                          ) : (
                            <span className="text-gray-500">No Report</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <nav className="px-6 py-3 flex justify-center space-x-2">
              {pageNumbers.map((number) => (
                <button
                  key={number}
                  onClick={() => setCurrentPage(number)}
                  className={`px-3 py-1 rounded cursor-pointer ${
                    currentPage === number
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {number}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* medicine history */}
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Pharmacy Orders</h2>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[1100px] bg-white rounded-lg shadow overflow-hidden">
              {/* Header Row */}
              <div className="flex bg-gray-50 font-medium text-gray-700 text-sm p-4 border-b border-gray-200">
                <div className="w-[50px] flex-shrink-0">ID</div>
                <div className="w-[150px] flex-shrink-0">Vendor Name</div>
                <div className="w-[150px] flex-shrink-0">Customer Name</div>
                <div className="w-[100px] flex-shrink-0">Delivered By</div>
                <div className="w-[120px] flex-shrink-0">Delivery Charge</div>
                <div className="w-[120px] flex-shrink-0">Sub Total</div>
                <div className="w-[120px] flex-shrink-0">Total</div>
                <div className="w-[240px] flex-shrink-0">Items</div>
                <div className="w-[80px] flex-shrink-0">Actions</div>
              </div>

              {currentPharmacyOrders.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  No pharmacy orders found.
                </div>
              ) : (
                currentPharmacyOrders.map((order) => {
                  let items = [];
                  try {
                    items = JSON.parse(order.items || "[]");
                  } catch {
                    items = [];
                  }

                  return (
                    <div
                      key={order.id}
                      className="flex p-4 border-b border-gray-100 hover:bg-gray-50 text-sm items-center"
                    >
                      <div className="w-[50px] flex-shrink-0 font-medium">
                        {order.id}
                      </div>
                      <div className="w-[150px] flex-shrink-0">
                        {order.vendor_name || "N/A"}
                      </div>
                      <div className="w-[150px] flex-shrink-0">
                        {order.customer_name || "N/A"}
                      </div>
                      <div className="w-[100px] flex-shrink-0">
                        {order.delivered_by_name || "N/A"}
                      </div>
                      <div className="w-[120px] flex-shrink-0">
                        {appSettings.default_currency}
                        {order.delivery_charge?.toFixed(2) || "0.00"}
                      </div>
                      <div className="w-[120px] flex-shrink-0">
                        {appSettings.default_currency}
                        {order.sub_total?.toFixed(2) || "0.00"}
                      </div>
                      <div className="w-[120px] flex-shrink-0">
                        {appSettings.default_currency}
                        {order.total?.toFixed(2) || "0.00"}
                      </div>

                      <div className="w-[240px] flex-shrink-0 space-y-1 text-xs max-h-24 overflow-y-auto">
                        {items.length === 0 ? (
                          <span className="text-gray-400">No Items</span>
                        ) : (
                          items.map((item, idx) => (
                            <div key={idx} className="flex gap-2 items-center">
                              <img
                                src={`${img_url}${item.image}`}
                                alt={item.product_name}
                                className="h-6 w-6 object-cover rounded"
                              />
                              <div>
                                <div>{item.product_name}</div>
                                <div className="text-gray-600">
                                  Qty: {item.qty}, Price: $
                                  {item.price.toFixed(2)}
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="w-[80px] flex-shrink-0">
                        {order.prescription ? (
                          <a
                            href={`${img_url}${order.prescription}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-900 text-sm font-semibold"
                          >
                            View
                          </a>
                        ) : (
                          <span className="text-gray-400 text-xs">
                            No Prescription
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex justify-center space-x-2 text-sm">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded border cursor-pointer ${
                currentPage === 1
                  ? "text-gray-400 border-gray-300"
                  : "text-indigo-600 border-indigo-600 hover:bg-indigo-50 cursor-pointer"
              }`}
            >
              Prev
            </button>

            {[...Array(totalPharmacyPages)].map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => goToPage(page)}
                  className={`px-3 py-1 rounded border cursor-pointer ${
                    page === currentPage
                      ? "bg-indigo-600 text-white border-indigo-600 cursor-pointer"
                      : "text-indigo-600 border-indigo-600 hover:bg-indigo-50 cursor-pointer"
                  }`}
                >
                  {page}
                </button>
              );
            })}

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPharmacyPages}
              className={`px-3 py-1 rounded border cursor-pointer ${
                currentPage === totalPharmacyPages
                  ? "text-gray-400 border-gray-300 cursor-pointer"
                  : "text-indigo-600 border-indigo-600 hover:bg-indigo-50 cursor-pointer"
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main dashboard
const PatientDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatientData, setSelectedPatientData] = useState(null);
  const { user, appSettings } = useAuth();

  const scrollPosition = useRef(0);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await axios.get(`${api_url}${emr_get_customer}`);
        setPatients(res.data?.result || []);
      } catch (err) {
         alert("sorry something went wrong");
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, [user.id]);
  // Fetch patient details
  const handleSelectPatient = async (patientId) => {
    scrollPosition.current = window.scrollY;
    setLoading(true);
    try {
      const res = await axios.post(`${api_url}${get_emr_data}`, {
        patient_id: patientId,
      });
      setSelectedPatientData({
        customer: res.data?.emr_data?.customer || {},
        appointments: res.data?.emr_data?.appointments || [],
        consultations: res.data?.emr_data?.consultations || [],
        laborders: res.data?.emr_data?.lab_orders || [],
        pharmacyorders: res.data?.emr_data?.pharmacy_orders || [],
      });

      window.scrollTo(0, 0);
    } catch (err) {
      alert("sorry something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedPatientData(null);
    window.scrollTo(0, scrollPosition.current);
  };

  if (loading) {
    return (
      <div className="px-4 py-8 text-center text-gray-500">Loading...</div>
    );
  }

  return (
    <div className="px-4 py-8 max-w-6xl mx-auto">
      {selectedPatientData ? (
        <PatientOverview patient={selectedPatientData} onBack={handleBack} />
      ) : (
        <PatientList patients={patients} onSelect={handleSelectPatient} />
      )}
    </div>
  );
};

export default PatientDashboard;
