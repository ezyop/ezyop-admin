const AppointmentStatusPanel = ({
  filteredAppointments,
  searchTerm,
  setSearchTerm,
  filterStatusId,
  setFilterStatusId,
  statusOptions,
  doctors,
  handleAppointmentClick,
  getApptColor,
  setShowNewAppointmentModal,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">
            Appointment Status
          </h2>
          <span className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
            {filteredAppointments.length} Total
          </span>
        </div>
      </div>
      <div className="p-4">
        {/* Search Bar */}
        <div className="mb-4 relative">
          <input
            type="text"
            placeholder="Search appointments..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <i className="fas fa-search absolute left-3 top-2.5 text-gray-400"></i>
        </div>

        {/* Status Tabs */}
        <div className="flex space-x-2 mb-4 overflow-x-auto pb-2">
          {statusOptions.map((status) => (
            <button
              key={status.id}
              onClick={() => setFilterStatusId(status.id)}
              className={`px-3 py-1 rounded text-sm whitespace-nowrap ${
                filterStatusId === status.id
                  ? "bg-indigo-100 text-indigo-800"
                  : "bg-gray-100 text-gray-800"
              } cursor-pointer`}
            >
              {status.name}
            </button>
          ))}
        </div>

        {/* Appointment Cards */}
        {filteredAppointments.length > 0 ? (
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredAppointments.map((appointment, index) => (
              <div
                key={index}
                onClick={() => handleAppointmentClick(appointment)}
                className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="font-medium text-gray-900">
                    {appointment.start_time}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${getApptColor(
                      appointment.status_name
                    )}`}
                  >
                    {appointment.status_name}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="text-sm font-medium">
                    {appointment.customer_name || "Unnamed"}
                  </div>
                  <div className="text-xs text-gray-500 font-bold">
                    Booking ID: {appointment.id}
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  <div>
                    Doctor Name:{" "}
                    {doctors.find((d) => d.id === appointment.doctor_id)
                      ?.doctor_name || "N/A"}
                  </div>
                  <div>Payment Name : {appointment.payment_name}</div>
                  <div>Title : {appointment.title}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-4xl text-gray-300 mb-3">
              <i className="fas fa-calendar-day"></i>
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-1">
              No Appointments Today
            </h3>
            <p className="text-gray-500 text-sm">
              There are no appointments scheduled for today.
            </p>
            <button
              onClick={() => setShowNewAppointmentModal(true)}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer"
            >
              <i className="fas fa-plus mr-2"></i>
              Schedule New
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentStatusPanel;
