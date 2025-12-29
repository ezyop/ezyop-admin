const PatientViewModal = ({
  isModalOpen,
  setIsModalOpen,
  selectedPatient,
  genderOptions,
}) => {
  if (!isModalOpen || !selectedPatient) return null;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl relative">
        <h2 className="text-xl font-bold mb-4">Patient Details</h2>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>
            <strong>Patient ID:</strong> {selectedPatient.id}
          </li>
          <li>
            <strong>Patient Name:</strong> {selectedPatient.patient_name}
          </li>
          <li>
            <strong>Phone Number:</strong> {selectedPatient.phone_number}
          </li>
          <li>
            <strong>Age:</strong> {selectedPatient.age}
          </li>
          <li>
            <strong>Weight:</strong> {selectedPatient.weight}
          </li>
          <li>
            <strong>Gender:</strong>{" "}
            {genderOptions.find((g) => g.id === Number(selectedPatient.gender))
              ?.value || "N/A"}
          </li>
          <li>
            <strong>Blood Group:</strong> {selectedPatient.blood_group}
          </li>
          <li>
            <strong>Email:</strong> {selectedPatient.email}
          </li>
        </ul>
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer"
          onClick={() => setIsModalOpen(false)}
        >
          <i className="fas fa-times text-lg"></i>
        </button>
      </div>
    </div>
  );
};

export default PatientViewModal;
