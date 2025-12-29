import { api_url, receptionist_update_patient } from "../../constants/constant";

const PatientEditModal = ({
  isEditModalOpen,
  setIsEditModalOpen,
  editingPatient,
  setEditingPatient,
  originalPatient,
  user,
  setShowEdit,
  fetchPatients,
}) => {
  if (!isEditModalOpen || !editingPatient) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const hasChanged =
      editingPatient.patient_name !== originalPatient.patient_name ||
      editingPatient.phone_number !== originalPatient.phone_number ||
      editingPatient.address !== originalPatient.address ||
      editingPatient.email !== originalPatient.email ||
      editingPatient.age !== originalPatient.age ||
      editingPatient.weight !== originalPatient.weight;

    if (!hasChanged) {
      alert("Please make changes before saving.");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editingPatient.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      const response = await fetch(`${api_url}${receptionist_update_patient}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingPatient.id,
          patient_name: editingPatient.patient_name,
          phone_number: editingPatient.phone_number,
          address: editingPatient.address,
          email: editingPatient.email,
          receptionist_id: user.id,
          age: editingPatient.age,
          weight: editingPatient.weight,
        }),
      });

      const data = await response.json();

      if (data.status === 1) {
        setIsEditModalOpen(false);
        setShowEdit(true);
        setTimeout(() => setShowEdit(false), 1500);
        fetchPatients();
      } else {
        alert("Update failed: " + (data.message || "Unknown error"));
      }
    } catch (error) {
      alert("Failed to update patient");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md relative my-8 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4">Edit Patient</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Patient ID</label>
            <input
              type="text"
              value={editingPatient.id}
              readOnly
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Name</label>
            <input
              type="text"
              value={editingPatient.patient_name}
              onChange={(e) =>
                setEditingPatient({
                  ...editingPatient,
                  patient_name: e.target.value,
                })
              }
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Phone Number</label>
            <input
              type="text"
              value={editingPatient.phone_number}
              onChange={(e) => {
                const numericValue = e.target.value.replace(/\D/g, "");
                setEditingPatient({
                  ...editingPatient,
                  phone_number: numericValue,
                });
              }}
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Age</label>
            <input
              type="number"
              value={editingPatient.age}
              onChange={(e) =>
                setEditingPatient({
                  ...editingPatient,
                  age: e.target.value,
                })
              }
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Weight (kg)</label>
            <input
              type="number"
              value={editingPatient.weight}
              onChange={(e) =>
                setEditingPatient({
                  ...editingPatient,
                  weight: e.target.value,
                })
              }
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Address</label>
            <textarea
              value={editingPatient.address}
              onChange={(e) =>
                setEditingPatient({
                  ...editingPatient,
                  address: e.target.value,
                })
              }
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Email</label>
            <input
              type="email"
              value={editingPatient.email}
              onChange={(e) =>
                setEditingPatient({
                  ...editingPatient,
                  email: e.target.value,
                })
              }
              className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientEditModal;
