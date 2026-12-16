
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import { products as localProducts } from "../data/Mobiles";

const ShopContext = createContext();

const API_URL = "https://mobile-website-pruz.onrender.com/api/products";

const getStoredData = (key, defaultValue) => {
  try {
    const storedData = localStorage.getItem(key);
    return storedData ? JSON.parse(storedData) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return defaultValue;
  }
};

// PRODUCT NAME + BRAND BASED DUPLICATE CHECK
const getProductKey = (product) => {
  return `${String(product.brand || "").trim().toLowerCase()}-${String(
    product.name || ""
  ).trim().toLowerCase()}`;
};

// COMBINE LOCAL + MONGODB PRODUCTS
const combineProducts = (local, database) => {
  const productMap = new Map();

  // First add local products
  local.forEach((product) => {
    productMap.set(getProductKey(product), product);
  });

  // Then merge MongoDB products
  database.forEach((product) => {
    const key = getProductKey(product);
    const existingProduct = productMap.get(key);

    const formattedProduct = {
      ...(existingProduct || {}),
      ...product,

      // IMPORTANT: Preserve existing local ID
      id: existingProduct
        ? existingProduct.id
        : String(product._id),

      // Preserve existing product image and category
      image: existingProduct?.image || product.image,

      category:
        existingProduct?.category ||
        product.category ||
        "smart",

      specs:
        existingProduct?.specs ||
        product.specs ||
        (Array.isArray(product.storage)
          ? product.storage.join(" • ")
          : product.storage || ""),
    };

    // Keep MongoDB ID separately for future admin operations
    formattedProduct._id = product._id;

    productMap.set(key, formattedProduct);
  });

  return Array.from(productMap.values());
};

export function ShopProvider({ children }) {
  // PRODUCTS
  const [products, setProducts] = useState(localProducts);

  const [loading, setLoading] = useState(true);
  const [productError, setProductError] = useState("");

  // FETCH MONGODB PRODUCTS
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        const combinedProducts = combineProducts(
          localProducts,
          data
        );

        setProducts(combinedProducts);
        setProductError("");
      } catch (error) {
        console.error("Product Fetch Error:", error);

        setProducts(localProducts);
        setProductError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // CART
  const [cart, setCart] = useState(() =>
    getStoredData("mobilehub_cart", [])
  );

  // WISHLIST
  const [wishlist, setWishlist] = useState(() =>
    getStoredData("mobilehub_wishlist", [])
  );

  // ORDERS
  const [orders, setOrders] = useState(() =>
    getStoredData("mobilehub_orders", [])
  );

  // SAVE CART
  const saveCart = (updatedCart) => {
    setCart(updatedCart);
    localStorage.setItem(
      "mobilehub_cart",
      JSON.stringify(updatedCart)
    );
  };

  // SAVE WISHLIST
  const saveWishlist = (updatedWishlist) => {
    setWishlist(updatedWishlist);
    localStorage.setItem(
      "mobilehub_wishlist",
      JSON.stringify(updatedWishlist)
    );
  };

  // SAVE ORDERS
  const saveOrders = (updatedOrders) => {
    setOrders(updatedOrders);
    localStorage.setItem(
      "mobilehub_orders",
      JSON.stringify(updatedOrders)
    );
  };

  // ADD TO CART
  const addToCart = (product, selectedStorage, selectedColor) => {
    const existingProduct = cart.find(
      (item) =>
        item.id === product.id &&
        item.selectedStorage === selectedStorage &&
        item.selectedColor === selectedColor
    );

    let updatedCart;

    if (existingProduct) {
      updatedCart = cart.map((item) =>
        item.id === product.id &&
        item.selectedStorage === selectedStorage &&
        item.selectedColor === selectedColor
          ? {
              ...item,
              quantity: Number(item.quantity || 0) + 1,
            }
          : item
      );
    } else {
      updatedCart = [
        ...cart,
        {
          ...product,
          selectedStorage,
          selectedColor,
          quantity: 1,
        },
      ];
    }

    saveCart(updatedCart);
  };

  // REMOVE FROM CART
  const removeFromCart = (
    productId,
    selectedStorage,
    selectedColor
  ) => {
    const updatedCart = cart.filter(
      (item) =>
        !(
          item.id === productId &&
          item.selectedStorage === selectedStorage &&
          item.selectedColor === selectedColor
        )
    );

    saveCart(updatedCart);
  };

  // CHANGE QUANTITY
  const changeQuantity = (
    productId,
    change,
    selectedStorage,
    selectedColor
  ) => {
    const updatedCart = cart
      .map((item) => {
        if (
          item.id === productId &&
          item.selectedStorage === selectedStorage &&
          item.selectedColor === selectedColor
        ) {
          return {
            ...item,
            quantity: Number(item.quantity || 0) + change,
          };
        }

        return item;
      })
      .filter((item) => item.quantity > 0);

    saveCart(updatedCart);
  };

  // WISHLIST
  const toggleWishlist = (product) => {
    const exists = wishlist.some(
      (item) => item.id === product.id
    );

    const updatedWishlist = exists
      ? wishlist.filter((item) => item.id !== product.id)
      : [...wishlist, product];

    saveWishlist(updatedWishlist);
  };

  const isWishlisted = (productId) => {
    return wishlist.some(
      (item) => item.id === productId
    );
  };

  // CART COUNT
  const cartCount = cart.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  // CART TOTAL
  const cartTotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  // PLACE ORDER
  const placeOrder = (orderDetails) => {
    if (cart.length === 0) return null;

    const newOrder = {
      id: Date.now(),
      orderNumber: `MH${Date.now()}`,
      items: [...cart],
      customer: orderDetails.customer,
      paymentMethod: orderDetails.paymentMethod,
      deliveryCharge: orderDetails.deliveryCharge,
      total: orderDetails.total,
      status: "Order Placed",
      createdAt: new Date().toLocaleString("en-IN"),
    };

    saveOrders([newOrder, ...orders]);
    saveCart([]);

    return newOrder;
  };

  // CHECK ORDER ID
  const isMatchingOrder = (order, orderId) => {
    return [
      order.id,
      order.orderId,
      order.orderNumber,
    ].some(
      (id) =>
        id !== undefined &&
        id !== null &&
        String(id) === String(orderId)
    );
  };

  // UPDATE ORDER STATUS
  const updateOrderStatus = (orderId, newStatus) => {
    const updatedOrders = orders.map((order) => {
      if (!isMatchingOrder(order, orderId)) return order;

      return {
        ...order,
        status: newStatus,
        statusUpdatedAt: new Date().toLocaleString("en-IN"),
      };
    });

    saveOrders(updatedOrders);
  };

  // MOVE TO NEXT STATUS
  const moveToNextStatus = (orderId) => {
    const trackingSteps = [
      "Order Placed",
      "Order Confirmed",
      "Shipped",
      "Out for Delivery",
      "Delivered",
    ];

    const updatedOrders = orders.map((order) => {
      if (!isMatchingOrder(order, orderId)) return order;

      if (order.status === "Cancelled") return order;

      const currentStatus = order.status || "Order Placed";

      const currentIndex = trackingSteps.findIndex(
        (step) =>
          step.toLowerCase() === currentStatus.toLowerCase()
      );

      if (
        currentIndex === -1 ||
        currentIndex >= trackingSteps.length - 1
      ) {
        return order;
      }

      return {
        ...order,
        status: trackingSteps[currentIndex + 1],
        statusUpdatedAt: new Date().toLocaleString("en-IN"),
      };
    });

    saveOrders(updatedOrders);
  };

  // CANCEL ORDER
  const cancelOrder = (orderId) => {
    const updatedOrders = orders.map((order) => {
      if (!isMatchingOrder(order, orderId)) return order;

      if (
        order.status === "Delivered" ||
        order.status === "Cancelled"
      ) {
        return order;
      }

      return {
        ...order,
        status: "Cancelled",
        cancelledAt: new Date().toLocaleString("en-IN"),
      };
    });

    saveOrders(updatedOrders);
  };

  return (
    <ShopContext.Provider
      value={{
        products,
        loading,
        productError,

        cart,
        addToCart,
        removeFromCart,
        changeQuantity,
        cartCount,
        cartTotal,

        wishlist,
        toggleWishlist,
        isWishlisted,

        orders,
        placeOrder,
        cancelOrder,

        updateOrderStatus,
        moveToNextStatus,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}
