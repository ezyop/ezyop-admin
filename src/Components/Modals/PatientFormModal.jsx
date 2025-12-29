import { useState } from "react";
import { api_url, receptionist_create_patient } from "../../constants/constant";

const PatientFormModal = ({
  showModal,
  setShowModal,
  user,
  setShowSuccess,
  fetchPatients,
}) => {
  const [formData, setFormData] = useState({
    patient_name: "",
    phone_number: "",
    email: "",
    address: "",
    gender: "",
    gender_id: "",
    blood_group: "",
    age: "",
    weight: "",
  });

  const genderOptions = [
    { id: 1, value: "Male" },
    { id: 2, value: "Female" },
    { id: 3, value: "Other" },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone_number") {
      const numericValue = value.replace(/\D/g, "");
      setFormData((prev) => ({
        ...prev,
        [name]: numericValue,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        patient_name: formData.patient_name,
        phone_number: formData.phone_number,
        email: formData.email || null,
        address: formData.address || null,
        gender: formData.gender_id || null,
        blood_group: formData.blood_group || null,
        age: formData.age || null,
        weight: formData.weight || null,
        receptionist_id: user.id,
      };

      const response = await fetch(`${api_url}${receptionist_create_patient}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
        }, 1500);

        setFormData({
          patient_name: "",
          phone_number: "",
          email: "",
          address: "",
          gender_id: "",
          gender: "",
          blood_group: "",
          age: "",
          weight: "",
        });

        setShowModal(false);
        fetchPatients();
      } else {
        const data = await response.json();
        alert(data.message || "Failed to create patient");
      }
    } catch (error) {
      alert("An error occurred while creating patient");
    }
  };

  if (!showModal) return null;

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-xl p-6 relative">
        <h2 className="text-xl font-semibold mb-4">Add New Patient</h2>

        <form
          className="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4"
          onSubmit={handleSubmit}
        >
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Patient Name *
            </label>
            <input
              type="text"
              name="patient_name"
              value={formData.patient_name}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email *
            </label>
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Gender *
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={(e) => {
                const selectedOption = e.target.options[e.target.selectedIndex];
                const selectedId = selectedOption.getAttribute("data-id");

                setFormData((prev) => ({
                  ...prev,
                  gender: e.target.value,
                  gender_id: selectedId,
                }));
              }}
              className="w-full border border-gray-300 rounded p-2"
              required
            >
              <option value="" data-id="">
                Select
              </option>
              {genderOptions.map((option) => (
                <option
                  key={option.id}
                  value={option.value}
                  data-id={option.id}
                >
                  {option.value}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Age *
            </label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Weight (kg) *
            </label>
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Phone Number *
            </label>
            <input
              type="text"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Address *
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Blood Group *
            </label>
            <select
              name="blood_group"
              value={formData.blood_group}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
              required
            >
              <option value="">Select</option>
              <option>A+</option>
              <option>A-</option>
              <option>B+</option>
              <option>B-</option>
              <option>AB+</option>
              <option>AB-</option>
              <option>O+</option>
              <option>O-</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-5">
            <button
              type="button"
              className="px-4 py-2 h-10 rounded bg-gray-300 hover:bg-gray-400 cursor-pointer"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 h-10 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>

        <button
          onClick={() => setShowModal(false)}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 text-xl cursor-pointer"
        >
          &times;
        </button>
      </div>
    </div>
  );
};

export default PatientFormModal;
