import { useAuth } from "../context/AuthContext";
import { img_url } from "../constants/constant";

const Header = () => {
  const { user } = useAuth();

  return (
    <header className="bg-white shadow-sm z-10">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-semibold text-gray-800">
            Ezyop Hospital
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-200">
              {user?.profile_picture ? (
                <img
                  src={
                    user.profile_picture.startsWith("http")
                      ? user.profile_picture
                      : `${img_url}${user.profile_picture}`
                  }
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-gray-400 text-white">
                  <i className="fas fa-user"></i>
                </div>
              )}
            </div>

            <div>
              <div className="font-medium text-gray-800">{user?.name}</div>
              <div className="text-xs text-gray-500">Receptionist</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
