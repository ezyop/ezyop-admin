import { useState, useEffect } from "react";

const CalendarView = ({
  selectedDate,
  setSelectedDate,
  calendarView,
  setCalendarView,
  appointments,
  doctors,
  expandedDates,
  toggleExpandedDate,
  handleAppointmentClick,
}) => {
  const [dateRange, setDateRange] = useState({
    start: new Date(),
    end: new Date(new Date().setDate(new Date().getDate() + 7)),
  });

  const getStatusColor = (statusName) => {
    if (!statusName || typeof statusName !== "string") {
      return "bg-blue-100 text-gray-800";
    }

    switch (statusName.toLowerCase()) {
      case "admitted":
        return "bg-blue-100 text-blue-800";
      case "discharged":
        return "bg-green-100 text-green-800";
      case "critical":
        return "bg-red-100 text-red-800";
      case "stable":
        return "bg-emerald-100 text-emerald-800";
      case "under observation":
        return "bg-amber-100 text-amber-800";
      case "recovering":
        return "bg-indigo-100 text-indigo-800";
      case "outpatient":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-blue-100 text-gray-800";
    }
  };

  const generateCalendarDays = () => {
    const dateObj = new Date(selectedDate);

    if (isNaN(dateObj)) {
      return [];
    }

    const year = dateObj.getFullYear();
    const month = dateObj.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstDayOfWeek = firstDay.getDay();
    const prevMonthLastDate = new Date(year, month, 0).getDate();

    const days = [];

    const filterAppointmentsForDate = (date) =>
      appointments.filter((app) => {
        if (!app.start_time) return false;
        const appDate = new Date(app.start_time);
        return appDate.toDateString() === date.toDateString();
      });

    // Previous Month
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDate - i);
      days.push({
        date,
        isCurrentMonth: false,
        isToday: date.toDateString() === new Date().toDateString(),
        appointments: filterAppointmentsForDate(date),
      });
    }

    // Current Month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = new Date(year, month, i);
      days.push({
        date,
        isCurrentMonth: true,
        isToday: date.toDateString() === new Date().toDateString(),
        appointments: filterAppointmentsForDate(date),
      });
    }

    // Next Month
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      days.push({
        date,
        isCurrentMonth: false,
        isToday: date.toDateString() === new Date().toDateString(),
        appointments: filterAppointmentsForDate(date),
      });
    }

    return days;
  };

  const getStartOfWeek = (date) => {
    const day = date.getDay();
    const diff = date.getDate() - day;
    return new Date(date.setDate(diff));
  };

  const generateWeekView = () => {
    const startOfWeek = getStartOfWeek(new Date());
    const week = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);

      const isToday = new Date().toDateString() === date.toDateString();

      const appointmentsForDay = appointments.filter((a) => {
        const appointmentDate = new Date(a.start_time);
        return appointmentDate.toDateString() === date.toDateString();
      });

      week.push({
        date,
        isToday,
        appointments: appointmentsForDay,
      });
    }

    return week;
  };

  const handlePrevious = () => {
    const newDate = new Date(selectedDate);
    if (calendarView === "month") {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (calendarView === "week") {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    setSelectedDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(selectedDate);
    if (calendarView === "month") {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (calendarView === "week") {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  useEffect(() => {
    if (typeof selectedDate === "string") {
      setSelectedDate(new Date(selectedDate));
    }
  }, [selectedDate]);

  const generateSlots = (interval = 30) => {
    const slots = [];
    let now = new Date();
    now.setSeconds(0, 0);

    const minutes = now.getMinutes();
    const roundedMinutes = Math.ceil(minutes / interval) * interval;
    now.setMinutes(roundedMinutes);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 0, 0);

    while (now <= endOfDay) {
      slots.push(new Date(now));
      now = new Date(now.getTime() + interval * 60000);
    }

    return slots;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between">
        <div className="flex items-center space-x-2 mb-2 sm:mb-0">
          <button
            onClick={goToToday}
            className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 cursor-pointer !rounded-button whitespace-nowrap cursor-pointer"
          >
            Today
          </button>
          <button
            onClick={handlePrevious}
            className="p-1 rounded hover:bg-gray-100 cursor-pointer !rounded-button whitespace-nowrap cursor-pointer"
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          <button
            onClick={handleNext}
            className="p-1 rounded hover:bg-gray-100 cursor-pointer !rounded-button whitespace-nowrap cursor-pointer"
          >
            <i className="fas fa-chevron-right"></i>
          </button>
          {!isNaN(new Date(selectedDate)) && (
            <span>
              {new Date(selectedDate).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </span>
          )}
        </div>
        <div className="flex space-x-1">
          <button
            onClick={() => setCalendarView("month")}
            className={`px-3 py-1 rounded ${
              calendarView === "month"
                ? "bg-indigo-100 text-indigo-700"
                : "hover:bg-gray-100"
            } cursor-pointer !rounded-button whitespace-nowrap`}
          >
            Month
          </button>
          <button
            onClick={() => setCalendarView("week")}
            className={`px-3 py-1 rounded ${
              calendarView === "week"
                ? "bg-indigo-100 text-indigo-700"
                : "hover:bg-gray-100"
            } cursor-pointer !rounded-button whitespace-nowrap`}
          >
            Week
          </button>
          <button
            onClick={() => setCalendarView("day")}
            className={`px-3 py-1 rounded ${
              calendarView === "day"
                ? "bg-indigo-100 text-indigo-700"
                : "hover:bg-gray-100"
            } cursor-pointer !rounded-button whitespace-nowrap`}
          >
            Day
          </button>
        </div>
      </div>

      {calendarView === "month" && (
        <div className="p-4">
          <div className="grid grid-cols-7 gap-px">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="p-2 text-center text-sm font-medium text-gray-600"
              >
                {day}
              </div>
            ))}

            {generateCalendarDays().map((day, index) => (
              <div
                key={index}
                onClick={() => setSelectedDate(day.date)}
                className={`
                  p-1 min-h-[100px] border border-gray-100 overflow-hidden
                  ${
                    !day.isCurrentMonth
                      ? "bg-gray-50 text-gray-400"
                      : "bg-white"
                  }
                  ${day.isToday ? "ring-2 ring-indigo-500 ring-inset" : ""}
                  ${
                    day.date.toDateString() ===
                    new Date(selectedDate).toDateString()
                      ? "bg-indigo-50"
                      : ""
                  }
                  hover:bg-indigo-50 cursor-pointer transition-colors
                `}
              >
                <div className="flex justify-between items-start">
                  <span
                    className={`text-sm font-medium ${
                      day.isToday ? "text-indigo-600" : ""
                    }`}
                  >
                    {day.date.getDate()}
                  </span>
                  {day.appointments.length > 0 && (
                    <span className="text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full px-1.5">
                      {day.appointments.length}
                    </span>
                  )}
                </div>
                <div className="mt-1 max-h-[70px] overflow-y-auto space-y-1 pr-1">
                  {(expandedDates.includes(day.date.toDateString())
                    ? day.appointments
                    : day.appointments.slice(0, 5)
                  ).map((appointment, i) => (
                    <div
                      key={i}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAppointmentClick(appointment);
                      }}
                      className={`
                        text-xs truncate px-1 py-0.5 rounded bg-white border-l-2 
                        ${getStatusColor(appointment.status)}
                      `}
                    >
                      <div className="text-[10px] text-gray-600 truncate">
                        {appointment.start_time}
                      </div>
                      <div className="text-[10px] text-gray-600 truncate">
                        Dr.{" "}
                        {doctors.find((d) => d.id === appointment.doctor_id)
                          ?.doctor_name || "N/A"}{" "}
                        • #{appointment.id}
                      </div>
                    </div>
                  ))}

                  {day.appointments.length > 5 &&
                    !expandedDates.includes(day.date.toDateString()) && (
                      <div
                        className="text-[10px] text-indigo-600 px-1 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpandedDate(day.date);
                        }}
                      >
                        + {day.appointments.length - 5} more
                      </div>
                    )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {calendarView === "week" && (
        <div className="p-4">
          <div className="grid grid-cols-7 gap-px">
            {generateWeekView().map((day, index) => (
              <div key={index} className="text-center">
                <div
                  className={`
                    py-2 font-medium text-sm
                    ${day.isToday ? "text-indigo-600" : "text-gray-600"}
                  `}
                >
                  {day.date.toLocaleDateString("en-US", {
                    weekday: "short",
                  })}
                  <div
                    className={`
                      h-7 w-7 rounded-full mx-auto flex items-center justify-center
                      ${day.isToday ? "bg-indigo-600 text-white" : ""}
                    `}
                  >
                    {day.date.getDate()}
                  </div>
                </div>
                <div className="mt-2 space-y-2 px-1 min-h-[400px]">
                  {day.appointments.map((appointment, i) => (
                    <div
                      key={i}
                      onClick={() => handleAppointmentClick(appointment)}
                      className={`
                        p-2 text-xs rounded shadow-sm cursor-pointer
                        ${getStatusColor(appointment.status)}
                      `}
                    >
                      <div className="font-semibold text-[11px] text-left truncate">
                        #{appointment.id} • {appointment.start_time}
                      </div>
                      <div className="text-[11px] text-gray-700 text-left truncate">
                        Dr.{" "}
                        {doctors.find((d) => d.id === appointment.doctor_id)
                          ?.doctor_name || "N/A"}
                      </div>
                      <div className="text-[10px] text-gray-500 text-left">
                        {new Date(appointment.start_time).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}{" "}
                        at{" "}
                        {new Date(appointment.start_time).toLocaleTimeString(
                          "en-IN",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {calendarView === "day" && (
        <div className="p-4">
          <h3 className="text-lg font-medium mb-4">
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </h3>
          <div className="space-y-2">
            {Array.from({ length: 24 }, (_, i) => i).map((hour) => {
              const hourAppointments = appointments.filter((app) => {
                if (!app.start_time) return false;

                const start = new Date(app.start_time);
                const appDate = start.toDateString();
                const appHour = start.getHours();
                const selectedDateStr = selectedDate.toDateString();

                return appDate === selectedDateStr && appHour === hour;
              });

              return (
                <div key={hour} className="flex">
                  <div className="w-16 text-right pr-4 text-gray-500 font-medium">
                    {new Date(0, 0, 0, hour).toLocaleTimeString([], {
                      hour: "numeric",
                      hour12: true,
                    })}
                  </div>
                  <div className="flex-1 min-h-[60px] border-l-2 border-gray-200 pl-4">
                    {hourAppointments.length > 0 ? (
                      <div className="space-y-2">
                        {hourAppointments.map((appointment, i) => (
                          <div
                            key={i}
                            onClick={() => handleAppointmentClick(appointment)}
                            className={`p-2 rounded shadow-sm cursor-pointer ${getStatusColor(
                              appointment.status
                            )}`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-medium text-sm">
                                {new Date(
                                  appointment.start_time
                                ).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}{" "}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs ${getStatusColor(
                                  appointment.status
                                )}`}
                              >
                                {appointment.status_name || appointment.status}
                              </span>
                            </div>
                            <div className="text-sm text-gray-500">
                              Booking Id : #{appointment.id || "General"}
                            </div>
                            <div className="font-medium text-sm">
                              {appointment.customer_name}
                            </div>
                            <div className="text-sm text-gray-700">
                              Dr.{" "}
                              {doctors.find(
                                (d) => d.id === appointment.doctor_id
                              )?.doctor_name || "N/A"}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="h-full flex items-center text-gray-400 text-sm italic">
                        No appointments
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
