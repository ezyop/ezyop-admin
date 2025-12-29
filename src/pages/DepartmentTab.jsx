import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api_url, get_departments, img_url } from "../constants/constant";
import DepartmentDetailModal from "../Components/Modals/DepartmentDetailModal";

const DepartmentTab = () => {
  const { user } = useAuth();
  const [depart, setDepart] = useState([]);
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await fetch(`${api_url}${get_departments}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            receptionist_id: user.id,
          }),
        });

        const data = await response.json();

        if (data.status === 1) {
          setDepart(data.result);
        }
      } catch (error) {
        alert("Sorry Something Went Wrong");
      }
    };

    if (user?.id) {
      fetchDepartments();
    }
  }, [user?.id]);

  return (
    <div>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-gray-800">Departments</h1>

        {/* Department Cards */}
        {depart.length === 0 ? (
          <div className="text-center text-gray-500 py-10 col-span-full">
            No departments available.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {depart.map((dept) => (
              <div
                key={dept.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
              >
                {dept.image && (
                  <div className="h-32 overflow-hidden rounded mb-4">
                    <img
                      src={`${img_url}${dept.image}`}
                      alt="Department"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {dept.department_name}
                </h3>

                <p className="text-sm text-gray-600 line-clamp-3">
                  {dept.description}
                </p>

                <div className="mt-4 pt-4 border-t">
                  <button
                    onClick={() => {
                      setSelectedDepartment(dept);
                      setIsDeptModalOpen(true);
                    }}
                    className="text-indigo-600 hover:text-indigo-800 text-sm font-medium whitespace-nowrap cursor-pointer flex items-center"
                  >
                    <i className="fas fa-eye mr-2"></i>
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <DepartmentDetailModal
        isDeptModalOpen={isDeptModalOpen}
        setIsDeptModalOpen={setIsDeptModalOpen}
        selectedDepartment={selectedDepartment}
      />
    </div>
  );
};

export default DepartmentTab;