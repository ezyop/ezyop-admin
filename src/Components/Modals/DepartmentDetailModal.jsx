import { img_url } from "../../constants/constant";

const DepartmentDetailModal = ({
  isDeptModalOpen,
  setIsDeptModalOpen,
  selectedDepartment,
}) => {
  if (!isDeptModalOpen || !selectedDepartment) return null;

  return (
    <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center">
      <div
        className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setIsDeptModalOpen(false)}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer"
        >
          <i className="fas fa-times"></i>
        </button>

        {/* Department Title */}
        <h2 className="text-xl font-semibold mb-4 text-gray-800">
          {selectedDepartment.department_name}
        </h2>

        {/* Image */}
        {selectedDepartment.image && (
          <div className="mb-4">
            <img
              src={`${img_url}${selectedDepartment.image}`}
              alt="Department"
              className="w-full h-48 object-cover rounded-lg"
            />
          </div>
        )}

        {/* Description */}
        <div className="mt-4">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            Description
          </h3>
          <p className="text-gray-700 whitespace-pre-wrap">
            {selectedDepartment.description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DepartmentDetailModal;
