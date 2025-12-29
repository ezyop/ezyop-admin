
const Sidebar = ({
  activeTab,
  onTabChange,
  isCollapsed,
  onToggleCollapse,
  menuItems,
  logo,
}) => {
  const backgroundColor = "#9345fc";
  const hoverBackgroundColor = "#6D00FF";

  return (
    <div
      className={`bg-[${backgroundColor}] text-white transition-all duration-300 ${
        isCollapsed ? "w-20" : "w-64"
      } h-screen`}
    >
      <div className="p-4 flex items-center bg-[#f6f6f6] text-black justify-between">
        {!isCollapsed && (
          <div className="flex space-x-2 items-center">
            <img src={logo} width={50} alt="Ezyop Logo" />
            <h5 className="font-bold text-xl">Ezyop</h5>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1 rounded-full text-black hover:bg-[${backgroundColor}] cursor-pointer"
        >
          <i
            className={`fas ${
              isCollapsed ? "fa-chevron-right" : "fa-chevron-left"
            }`}
          ></i>
        </button>
      </div>

      <nav className="mt-6 overflow-y-auto h-full scrollbar-hide pb-10">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id} className="mb-2">
              <button
                onClick={() => onTabChange(item.id)}
                className={`flex items-center w-full p-3 cursor-pointer ${
                  activeTab === item.id
                    ? `bg-[${hoverBackgroundColor}]`
                    : `hover:bg-[${hoverBackgroundColor}]`
                } rounded-lg transition-colors`}
              >
                <i
                  className={`fas ${item.icon} ${
                    isCollapsed ? "text-xl" : "mr-3"
                  }`}
                ></i>
                {!isCollapsed && (
                  <span className="whitespace-nowrap">{item.name}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
