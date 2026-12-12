
import { Link, useParams } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function OrderDetails() {
  const { orderId } = useParams();

  const { orders, cancelOrder } = useShop();

  const order = (orders || []).find(
    (item) =>
      String(item.id) === String(orderId) ||
      String(item.orderId) === String(orderId) ||
      String(item.orderNumber) === String(orderId)
  );

  if (!order) {
    return (
      <div className="container py-5 text-center">
        <h2>Order Not Found</h2>
        <p>We couldn't find this order.</p>

        <Link to="/orders" className="btn btn-primary">
          My Orders
        </Link>
      </div>
    );
  }

  const status = order.status || "Order Placed";

  const isCancelled = status === "Cancelled";
  const isDelivered = status === "Delivered";

  const paymentNames = {
    cod: "Cash on Delivery",
    upi: "UPI Payment",
    card: "Credit / Debit Card",
  };

  const trackingSteps = [
    {
      title: "Order Placed",
      description: "Your order has been placed.",
      icon: "bi-check-lg",
    },
    {
      title: "Order Confirmed",
      description: "Your order is confirmed.",
      icon: "bi-box-seam",
    },
    {
      title: "Shipped",
      description: "Your package has been shipped.",
      icon: "bi-truck",
    },
    {
      title: "Out for Delivery",
      description: "Your package is on the way.",
      icon: "bi-geo-alt",
    },
    {
      title: "Delivered",
      description: "Your order has been delivered.",
      icon: "bi-house-check",
    },
  ];

  const currentStepIndex = trackingSteps.findIndex(
    (step) =>
      step.title.toLowerCase() === status.toLowerCase()
  );

  const activeStep = currentStepIndex === -1
    ? 0
    : currentStepIndex;

  const handleCancelOrder = () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (confirmed) {
      cancelOrder(order.id ?? order.orderId ?? order.orderNumber);
    }
  };

  return (
    <div className="order-details-page">
      <div className="container py-4">

        {/* BREADCRUMB */}
        <div className="mb-4">
          <Link to="/orders">My Orders</Link>
          <span className="mx-2">/</span>
          <span>Order Details</span>
        </div>

        {/* HEADER */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h2>Order Details</h2>

            <p className="text-muted mb-0">
              Order #{order.orderNumber || order.orderId || order.id}
            </p>
          </div>

          <span
            className={`order-status ${
              isCancelled
                ? "cancelled"
                : isDelivered
                ? "delivered"
                : ""
            }`}
          >
            {status}
          </span>
        </div>

        {/* ORDER STATUS */}
        <div className="order-status-card mb-4">
          <h4>
            {isCancelled
              ? "Order Cancelled"
              : isDelivered
              ? "Order Delivered Successfully"
              : "Order Status"}
          </h4>

          <p className="mb-0">
            {isCancelled
              ? "This order has been cancelled."
              : isDelivered
              ? "Your order has been delivered."
              : `Current status: ${status}`}
          </p>

          {order.cancelledAt && isCancelled && (
            <small className="d-block mt-2 text-muted">
              Cancelled on: {order.cancelledAt}
            </small>
          )}
        </div>

        {/* TRACKING */}
        {!isCancelled && (
          <div className="order-tracking-section mb-4">
            <h4 className="mb-4">Order Tracking</h4>

            <div className="tracking-progress">
              {trackingSteps.map((step, index) => {
                const completed = index <= activeStep;
                const active = index === activeStep;

                return (
                  <div
                    className={`tracking-step ${
                      completed ? "active" : ""
                    }`}
                    key={step.title}
                  >
                    <div className="tracking-icon">
                      <i className={`bi ${step.icon}`}></i>
                    </div>

                    <div className="tracking-info">
                      <h6>{step.title}</h6>

                      <p>{step.description}</p>

                      {active && (
                        <small className="text-success fw-semibold">
                          Current Status
                        </small>
                      )}

                      {!active && index < activeStep && (
                        <small className="text-muted">
                          Completed
                        </small>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ORDER ITEMS */}
        <div className="order-details-card mb-4">
          <h4 className="mb-3">Ordered Products</h4>

          {(order.items || []).map((item, index) => (
            <div
              className="d-flex align-items-center gap-3 border-bottom py-3"
              key={`${item.id || item.productId || "product"}-${index}`}
            >
              <img
                src={
                  item.image ||
                  item.images?.[0] ||
                  "https://via.placeholder.com/85"
                }
                alt={item.name || "Product"}
                style={{
                  width: "85px",
                  height: "85px",
                  objectFit: "contain",
                }}
              />

              <div className="flex-grow-1">
                <h6>{item.name || "Product"}</h6>

                <p className="text-muted mb-1">
                  Storage: {item.selectedStorage || item.storage || "N/A"}
                </p>

                <p className="text-muted mb-1">
                  Color: {item.selectedColor || "N/A"}
                </p>

                <p className="mb-0">
                  Quantity: {item.quantity || 1}
                </p>
              </div>

              <strong>
                ₹
                {(
                  Number(item.price || 0) *
                  Number(item.quantity || 1)
                ).toLocaleString("en-IN")}
              </strong>
            </div>
          ))}

          {(order.items || []).length === 0 && (
            <p className="text-muted">
              No product details available.
            </p>
          )}
        </div>

        {/* DELIVERY ADDRESS */}
        <div className="order-details-card mb-4">
          <h4 className="mb-3">Delivery Address</h4>

          <p className="mb-1">
            <strong>{order.customer?.name || "N/A"}</strong>
          </p>

          <p className="mb-1">
            {order.customer?.phone || ""}
          </p>

          {order.customer?.email && (
            <p className="mb-1">
              {order.customer.email}
            </p>
          )}

          <p className="mb-1">
            {order.customer?.address || ""}
          </p>

          <p className="mb-0">
            {order.customer?.city || ""}
            {order.customer?.state
              ? `, ${order.customer.state}`
              : ""}
            {order.customer?.pincode
              ? ` - ${order.customer.pincode}`
              : ""}
          </p>
        </div>

        {/* PAYMENT SUMMARY */}
        <div className="order-details-card mb-4">
          <h4 className="mb-3">Payment Summary</h4>

          <div className="d-flex justify-content-between mb-2">
            <span>Payment Method</span>

            <strong>
              {paymentNames[order.paymentMethod] ||
                order.paymentMethod ||
                "N/A"}
            </strong>
          </div>

          <div className="d-flex justify-content-between mb-2">
            <span>Delivery Charge</span>

            <strong>
              {Number(order.deliveryCharge || 0) === 0
                ? "FREE"
                : `₹${Number(order.deliveryCharge).toLocaleString("en-IN")}`}
            </strong>
          </div>

          <div className="d-flex justify-content-between border-top pt-3">
            <strong>Total Amount</strong>

            <strong>
              ₹
              {Number(
                order.total || order.amount || 0
              ).toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="d-flex gap-3 flex-wrap">
          {!isCancelled && !isDelivered && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleCancelOrder}
            >
              Cancel Order
            </button>
          )}

          <Link
            to="/orders"
            className="btn btn-outline-primary"
          >
            Back to My Orders
          </Link>

          <Link
            to="/products"
            className="btn btn-primary"
          >
            Continue Shopping
          </Link>
        </div>

      </div>
    </div>
  );
}
