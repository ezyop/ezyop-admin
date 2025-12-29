import { v4 as uuidv4 } from "uuid";
import { useAuth } from "../context/AuthContext";

const FlutterwavePayment = ({
  amount,
  onSuccess,
  onError,
  selectedCustomer,
}) => {
  const { user, appSettings } = useAuth();

  const startFlutterwave = () => {
    if (!amount || Number(amount) <= 0) {
      alert("Enter valid amount");
      return;
    }

    if (!window.FlutterwaveCheckout) {
      alert("Flutterwave SDK not loaded. Please refresh the page.");
      return;
    }

    const customer = selectedCustomer || user;

    try {
      const flutterwave = window.FlutterwaveCheckout({
        public_key: appSettings.flutterwave_public_key,
        tx_ref: uuidv4(),
        amount: Number(amount),
        currency: appSettings?.default_currency || "INR",

        customer: {
          email: customer?.email || "",
          phonenumber:
            customer?.phone_number || customer?.phone_with_code || "",
          name: customer?.patient_name || customer?.first_name || "",
        },

        customizations: {
          title: appSettings?.app_name || "Hospital Management",
          description: "Appointment Booking Payment",
          logo: "",
        },

        callback: function (response) {
          if (response.status === "successful") {
            const paymentId = response.transaction_id || response.tx_ref;

            if (onSuccess) {
              onSuccess(Number(amount), paymentId);
            }
          } else {
            alert("Flutterwave payment failed:", response);
            if (onError) {
              onError({
                message: "Flutterwave payment failed or was cancelled",
                data: response,
              });
            }
          }
        },

        onclose: function () {},
      });

      return flutterwave;
    } catch (error) {
      
      if (onError) {
        onError({ message: "Failed to initialize Flutterwave payment" });
      }
    }
  };

  return (
    <button
      type="button"
      onClick={startFlutterwave}
      className="w-full text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-opacity cursor-pointer"
      style={{ backgroundColor: "#9345fc" }}
    >
      Pay with Flutterwave
    </button>
  );
};

export default FlutterwavePayment;
