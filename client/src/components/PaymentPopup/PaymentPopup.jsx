import { useCallback, useEffect, useState } from "react";
import axios from "../../api/_api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

function loadScript(src) {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const PaymentPopup = ({ isOpen, onClose, bookingData, onPaymentSuccess }) => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const [paymentInitiated, setPaymentInitiated] = useState(false);

  const initiatePayment = useCallback(async () => {
    if (!bookingData) {
      toast.error("Booking data missing.");
      onClose();
      return;
    }

    try {
      const loaded = await loadScript(
        "https://checkout.razorpay.com/v1/checkout.js"
      );
      if (!loaded) {
        toast.error("Razorpay SDK failed to load.");
        onClose();
        return;
      }

      const {
        data: { razorpay_key_id },
      } = await axios.get("/api/payment/get-razorpay-key-id");

      if (!razorpay_key_id) {
        toast.error("Payment gateway is not configured on the server.");
        onClose();
        return;
      }

      const amount = bookingData.amount || bookingData.seats?.length * 250 || 250;
      const orderId = `ORDER_${Date.now()}`;
      const {
        data: { order_id, currency, amount: backendAmount },
      } = await axios.post("/api/payment/order", {
        amount,
        seats: bookingData.seats,
        orderId,
      });

      const options = {
        key: razorpay_key_id,
        amount: backendAmount,
        currency,
        name: "BookShow",
        description: "Movie Ticket Payment",
        order_id,
        handler: async function (response) {
          try {
            const verifyRes = await axios.post("/api/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (!verifyRes.data?.success) {
              toast.error("Payment signature verification failed.");
              onClose();
              return;
            }

            await axios.post("/api/bookings", {
              ...bookingData,
              amount,
              payments: {
                id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                status: "Completed",
                initiatedAt: new Date(),
                amount,
              },
            });
            toast.success("Payment successful! Booking confirmed.");
            onPaymentSuccess?.();
            onClose();
            navigate("/my-booking", { replace: true });
          } catch (err) {
            toast.error(
              err?.response?.data?.message ||
                "Payment succeeded, but booking failed."
            );
            console.error(err);
            onClose();
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: { color: "#da2343" },
        modal: {
          ondismiss: () => {
            toast.info("Payment cancelled.");
            onClose();
          },
        },
      };

      new window.Razorpay(options).open();
    } catch (err) {
      console.error("Payment error:", err);
      toast.error(
        err?.response?.data?.message || "Something went wrong initiating payment."
      );
      onClose();
    }
  }, [bookingData, navigate, onClose, onPaymentSuccess, user?.email, user?.name]);

  useEffect(() => {
    if (isOpen && bookingData && !paymentInitiated) {
      setPaymentInitiated(true);
      initiatePayment();
    }
  }, [isOpen, bookingData, paymentInitiated, initiatePayment]);

  useEffect(() => {
    if (!isOpen) setPaymentInitiated(false);
  }, [isOpen]);

  return null;
};

export default PaymentPopup;
