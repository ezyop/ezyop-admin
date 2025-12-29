import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const RazorpayButton = ({ amount, onSuccess, onError, selectedCustomer }) => {
  const { user, appSettings } = useAuth();

  const loadRazorpay = async () => {
    if (!amount || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    const customer = selectedCustomer || user;

    const options = {
      key: appSettings?.razorpay_key,
      amount: amount * 100,
      currency: appSettings?.currency_short_code || "INR",
      name: appSettings?.app_name || "Hospital Management System",
      description: "Appointment Booking Payment",
      prefill: {
        email: customer?.email || "",
        contact: customer?.phone_number || customer?.phone_with_code || "",
        name: customer?.patient_name || customer?.first_name || "",
      },
      theme: {
        color: "#9345fc",
      },
      handler: function (response) {
        
        if (onSuccess) onSuccess(amount, response.razorpay_payment_id);
      },
      modal: {
        ondismiss: function () {
          if (onError) onError({ message: "Payment cancelled" });
        },
      },
      notes: {
        patient_id: customer?.id,
        appointment_type: "doctor_consultation",
      },
    };

    if (!window.Razorpay) {
      toast.error("Payment gateway not loaded. Please try again.");
      return;
    }

    try {
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      
      toast.error("Failed to initialize payment");
      if (onError) onError({ message: "Payment initialization failed" });
    }
  };

  return (
    <div>
      <toast position="top-right" />
      <button
        type="button"
        onClick={loadRazorpay}
        style={{
          backgroundColor: "#15649F",
          color: "#ffffff",
          border: "none",
          borderRadius: "8px",
          padding: "12px 16px",
          fontSize: "16px",
          fontWeight: "600",
          cursor: "pointer",
          transition: "all 0.3s ease",
          width: "100%",
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = "#9345fc";
          e.target.style.transform = "translateY(-1px)";
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = "#9345fc";
          e.target.style.transform = "translateY(0)";
        }}
        className="razorpay-pay-button hover:shadow-lg cursor-pointer"
      >
        Pay {appSettings.default_currency}
        {amount} with Razorpay
      </button>
    </div>
  );
};

export default RazorpayButton;
