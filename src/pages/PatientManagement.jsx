import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
  api_url,
  get_patients,
  receptionist_get_patient,
} from "../constants/constant";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import PatientFormModal from "../Components/Modals/PatientFormModal";
import PatientViewModal from "../Components/Modals/PatientViewModal";
import PatientEditModal from "../Components/Modals/PatientEditModal";

const PatientManagementTab = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [originalPatient, setOriginalPatient] = useState(null);
  const [showEdit, setShowEdit] = useState(false);

  const genderOptions = [
    { id: 1, value: "Male" },
    { id: 2, value: "Female" },
    { id: 3, value: "Other" },
  ];

  const backgroundColor = "#9345fc";

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${api_url}${get_patients}`,
        { receptionist_id: user.id },
        { headers: { "Content-Type": "application/json" } }
      );

      if (response.data.status === 1) {
        setPatients(response.data.result || []);
      } else {
        setError("Failed to load patients");
      }
    } catch (err) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = patients
    .filter((patient) =>
      patient.patient_name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => b.id - a.id);

  const patientsPerPage = 10;
  const indexOfLastPatient = currentPage * patientsPerPage;
  const indexOfFirstPatient = indexOfLastPatient - patientsPerPage;
  const currentPatients = filteredPatients.slice(
    indexOfFirstPatient,
    indexOfLastPatient
  );
  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);

  const handleView = (patient) => {
    setSelectedPatient(patient);
    setIsModalOpen(true);
  };

  const handleEditClick = async (patient) => {
    try {
      const response = await fetch(`${api_url}${receptionist_get_patient}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patient_id: patient.id }),
      });

      const data = await response.json();

      if (response.ok && data.status === 1 && data.result) {
        setEditingPatient(data.result);
        setOriginalPatient(data.result);
        setIsEditModalOpen(true);
      } else {
        alert("Patient not found");
      }
    } catch (error) {
      alert("Failed to fetch patient data");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">
          Patient Management
        </h1>
        <div className="flex items-center space-x-3">
          <button
            className={`px-4 py-2 text-white rounded-lg flex items-center cursor-pointer whitespace-nowrap bg-[${backgroundColor}]`}
            onClick={() => setShowModal(true)}
          >
            <i className="fas fa-plus mr-2"></i>
            Add New Patient
          </button>
        </div>
      </div>

      <PatientFormModal
        showModal={showModal}
        setShowModal={setShowModal}
        user={user}
        setShowSuccess={setShowSuccess}
        fetchPatients={fetchPatients}
      />

      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="fixed top-5 right-5 bg-violet-500 text-white px-4 py-2 rounded shadow-lg z-50"
          >
            Patient Registered Successfully!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Patient List */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 md:mb-0">
              Patient Records
            </h2>
            <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search patients..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-10 pr-4 py-2 w-full md:w-64 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm overflow-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gender
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Age
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Weight
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Blood Group
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentPatients.map((patient) => (
                <tr key={patient.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {patient.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {patient.patient_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {patient.phone_number}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {genderOptions.find((g) => g.id === Number(patient.gender))
                      ?.value || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {patient.age ?? "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {patient.weight ?? "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {patient.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {patient.blood_group}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        patient.status === 1
                          ? "bg-green-100 text-green-800"
                          : patient.status === 2
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {patient.status === 1
                        ? "Active"
                        : patient.status === 2
                        ? "Inactive"
                        : "Unknown"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleView(patient)}
                        className="text-indigo-600 hover:text-indigo-900 cursor-pointer !rounded-button whitespace-nowrap"
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                      <button
                        onClick={() => handleEditClick(patient)}
                        className="text-blue-600 hover:text-blue-900 cursor-pointer"
                      >
                        <i className="fas fa-edit"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <PatientViewModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          selectedPatient={selectedPatient}
          genderOptions={genderOptions}
        />

        <PatientEditModal
          isEditModalOpen={isEditModalOpen}
          setIsEditModalOpen={setIsEditModalOpen}
          editingPatient={editingPatient}
          setEditingPatient={setEditingPatient}
          originalPatient={originalPatient}
          user={user}
          setShowEdit={setShowEdit}
          fetchPatients={fetchPatients}
        />

        <AnimatePresence>
          {showEdit && (
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              className="fixed top-5 right-5 bg-violet-500 text-white px-4 py-2 rounded shadow-lg z-50"
            >
              Patient Details Updated Successfully!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        <div className="px-6 py-4 bg-white border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            {filteredPatients.length > 0 ? (
              <>
                Showing{" "}
                <span className="font-medium">{indexOfFirstPatient + 1}</span>{" "}
                to{" "}
                <span className="font-medium">
                  {indexOfLastPatient > filteredPatients.length
                    ? filteredPatients.length
                    : indexOfLastPatient}
                </span>{" "}
                of{" "}
                <span className="font-medium">{filteredPatients.length}</span>{" "}
                results
              </>
            ) : (
              <>No patients found.</>
            )}
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() =>
                setCurrentPage(currentPage > 1 ? currentPage - 1 : 1)
              }
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded-md ${
                currentPage === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer"
              } !rounded-button whitespace-nowrap`}
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 rounded-md cursor-pointer ${
                  currentPage === page
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                } cursor-pointer !rounded-button whitespace-nowrap`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() =>
                setCurrentPage(
                  currentPage < totalPages ? currentPage + 1 : totalPages
                )
              }
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded-md ${
                currentPage === totalPages
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer"
              } !rounded-button whitespace-nowrap`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientManagementTab;
