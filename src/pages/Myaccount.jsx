import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import {
  api_url,
  get_profile,
  img_url,
  profile_picture,
  profile_update,
} from "../constants/constant";

const Account = () => {
  const { user, setUser } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.post(
        `${api_url}${get_profile}`,
        { id: user.id },
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.data.status === 1) {
        setUser((prev) => ({ ...prev, ...response.data.result }));
      } else {
        alert("Failed To load Profile", response.data.message);
      }
    } catch (error) {
      alert("Sorry Something Went Wrong");
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const handleProfilePicChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("profile_picture", file);
      formData.append("receptionist_id", user.id);

      const uploadResponse = await axios.post(
        `${api_url}${profile_picture}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (uploadResponse.data.status === 1) {
        const relativePath = uploadResponse.data.result;
        const fullImageURL = `${img_url}${relativePath}?t=${Date.now()}`;

        setUser((prev) => ({
          ...prev,
          profile_picture: fullImageURL,
        }));

        alert("Profile picture updated successfully!");
      } else {
        alert("Upload failed: " + uploadResponse.data.message);
      }
    } catch (err) {
      alert("Error uploading image.");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUser((prevUser) => ({ ...prevUser, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const formData = new FormData();
      formData.append("id", user.id);
      formData.append("name", user.name);
      formData.append("user_name", user.user_name);
      formData.append("points", user.points);
      formData.append("profile_picture", user.profile_picture);

      const response = await axios.post(
        `${api_url}${profile_update}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.status === 1) {
        setUser((prev) => ({ ...prev, ...response.data.result }));
        alert("Profile updated successfully!");
      } else {
        alert("Update failed: " + response.data.message);
      }
    } catch (err) {
      alert("Error updating profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      <div className="bg-white shadow-md rounded-2xl p-4 sm:p-6 lg:flex items-start gap-6">
        {/* Profile Picture Section */}
        <div className="flex-shrink-0 text-center w-full lg:w-1/3 flex flex-col items-center relative mb-6 lg:mb-0">
          <div className="relative">
            <img
              src={
                user?.profile_picture?.startsWith("http")
                  ? user.profile_picture
                  : `${img_url}${user.profile_picture}`
              }
              alt="User Avatar"
              className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover ring-4 ring-indigo-200 mb-4"
            />

            <label
              htmlFor="profilePic"
              className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 bg-[#15649F] text-white rounded-full p-1.5 sm:p-2 cursor-pointer shadow-lg hover:bg-[#15649F] transition-colors"
            >
              <i className="fas fa-camera text-xs sm:text-sm"></i>
              <input
                type="file"
                id="profilePic"
                className="hidden"
                accept="image/*"
                onChange={handleProfilePicChange}
              />
            </label>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mt-2 break-words max-w-full">
            {user.name}
          </h2>
          <p className="text-[#15649F] text-sm font-medium mt-1">
            Receptionist
          </p>
        </div>

        {/* Form Section */}
        <div className="flex-1 w-full">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={user.name}
                  onChange={handleInputChange}
                  className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  User Name
                </label>
                <input
                  type="text"
                  name="user_name"
                  value={user.user_name}
                  onChange={handleInputChange}
                  className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  Hospital Name
                </label>
                <input
                  type="text"
                  value={`${user.hospital_name || ""}`}
                  disabled
                  className="w-full px-3 sm:px-4 py-2 border border-gray-300 bg-gray-100 rounded-lg text-gray-600"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  Points
                </label>
                <input
                  type="text"
                  value={user.points}
                  disabled
                  className="w-full px-3 sm:px-4 py-2 border border-gray-300 bg-gray-100 rounded-lg text-gray-600"
                />
              </div>

              {/* Save Button */}
              <div className="sm:col-span-2 mt-4 sm:mt-6">
                <button
                  type="submit"
                  disabled={isSaving}
                  className={`w-full bg-[#15649F] text-white px-5 py-3 rounded-lg font-medium transition-all cursor-pointer ${
                    isSaving
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-[#15649F] transform hover:scale-105"
                  }`}
                >
                  {isSaving ? (
                    <span className="flex items-center justify-center">
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Saving...
                    </span>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Account;
