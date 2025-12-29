import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/img/logo.webp";

// Import Components
import Sidebar from "../Components/Sidebar";
import Header from "../Components/Header";
import OverviewTab from "../pages/OverViewTable";
import PatientManagementTab from "../pages/PatientManagement";
import AppointmentsTab from "../pages/AppointmentTabs";
import DoctorsTab from "../pages/DoctorsTab";
import DepartmentTab from "../pages/DepartmentTab";
import DoctorSlotBookingTab from "../pages/Doctor";
import PatientDataTab from "../pages/Account";
import ProfileTab from "../pages/Myaccount";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem("selectedTab") || "overview";
  });
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { id: "overview", name: "Dashboard", icon: "fa-chart-pie" },
    { id: "patient", name: "Patient Management", icon: "fa-hospital-user" },
    { id: "Doctors", name: "Doctors", icon: "fas fa-user-md" },
    {
      id: "Doctorbook",
      name: "Doctor Slot Booking",
      icon: "fa-calendar-check",
    },
    {
      id: "appointments",
      name: "Appointments History",
      icon: "fa-calendar-check",
    },
    { id: "PatinetData", name: "Patient Data", icon: "fas fa-notes-medical" },
    { id: "department", name: "Department", icon: "fas fa-building" },
    { id: "profile", name: "Profile", icon: "fas fa-user" },
    { id: "logout", name: "Logout", icon: "fa-sign-out-alt" },
  ];

  const handleTabChange = (tabId) => {
    if (tabId === "logout") {
      setShowLogoutModal(true);
    } else {
      setActiveTab(tabId);
      localStorage.setItem("selectedTab", tabId);
    }
  };

  const handleConfirmLogout = () => {
    logout();
    setShowLogoutModal(false);
    navigate("/login");
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        isCollapsed={isMenuCollapsed}
        onToggleCollapse={() => setIsMenuCollapsed(!isMenuCollapsed)}
        menuItems={menuItems}
        logo={logo}
      />

      <div className="flex-1 flex flex-col lg:overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === "overview" && <OverviewTab />}
          {activeTab === "patient" && <PatientManagementTab />}
          {activeTab === "appointments" && <AppointmentsTab />}
          {activeTab === "Doctors" && <DoctorsTab />}
          {activeTab === "department" && <DepartmentTab />}
          {activeTab === "Doctorbook" && <DoctorSlotBookingTab />}
          {activeTab === "PatinetData" && <PatientDataTab />}
          {activeTab === "profile" && <ProfileTab />}
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/20  overflow-y-auto h-full w-full z-50 flex items-center justify-center shadow-lg">
          <div className="relative bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
            <div className="p-6">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full ">
                  <svg
                    className="h-6 w-6 text-red-300"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.928-.833-2.698 0L4.27 16.5c-.77.833.192 2.5 1.732 2.5z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg leading-6 font-medium text-gray-900 mt-4">
                  Confirm Logout
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">
                    Are you sure you want to logout?
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-4 flex flex-row-reverse gap-3">
              <button
                onClick={handleConfirmLogout}
                className="px-4 py-2 bg-[#6D00FF] text-white text-sm font-medium rounded-md hover:bg-[#6D00FF] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#6D00FF] transition-colors cursor-pointer"
              >
                Yes, Logout
              </button>
              <button
                onClick={handleCancelLogout}
                className="px-4 py-2 bg-white text-gray-700 text-sm font-medium border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
