
"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";

type Meal = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  tag: string;
  available: boolean;
};

type CartItem = {
  meal: Meal;
  quantity: number;
};

type OrderStatus =
  | "Pending"
  | "Preparing"
  | "Ready"
  | "Completed"
  | "Cancelled";

type OrderActivity = {
  id: number;
  status: OrderStatus;
  message: string;
  createdAt: string;
};

type Order = {
  reference: string;
  name: string;
  phone: string;
  total: number;
  type: string;
  tableNumber: string;
  instructions: string;
  items: CartItem[];
  status: OrderStatus;
  createdAt: string;
  activities: OrderActivity[];
  estimatedPrepTime: number;
  estimatedReadyAt: string;
};


type RestaurantNotification = {
  id: number;
  orderReference: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
};


const categories = [
  "All",
  "Main Dishes",
  "Rice",
  "Seafood",
  "Drinks",
  "Desserts",
];

const meals: Meal[] = [
  {
    id: 1,
    name: "Special Jollof Rice",
    description: "Smoky Nigerian jollof served with grilled chicken and delicious sides.",
    price: 8500,
    category: "Rice",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700",
    tag: "Bestseller",
    available: true,
  },
  {
    id: 2,
    name: "Grilled Seafood Platter",
    description: "Fresh seafood prepared with our signature spices.",
    price: 18000,
    category: "Seafood",
    image: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=700",
    tag: "Chef's choice",
    available: true,
  },
  {
    id: 3,
    name: "Grilled Chicken",
    description: "Tender chicken grilled to perfection.",
    price: 12000,
    category: "Main Dishes",
    image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=700",
    tag: "",
    available: true,
  },
  {
    id: 4,
    name: "Fresh Fruit Drink",
    description: "A refreshing blend of freshly prepared fruits.",
    price: 4500,
    category: "Drinks",
    image: "https://images.unsplash.com/photo-1546173159-315724a31696?w=700",
    tag: "Refreshing",
    available: true,
  },
];

const formatPrice = (amount: number) =>
  `₦${amount.toLocaleString("en-NG")}`;


function AdminDashboard({
  orders,
  menuMeals,
  notifications,
  defaultPrepTime,
  onUpdatePrepTime,
  onBack,
  onUpdateStatus,
  onUpdateMeals,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
}: {
  orders: Order[];
  menuMeals: Meal[];
  notifications: RestaurantNotification[];
  onBack: () => void;
  onUpdateStatus: (reference: string, status: OrderStatus) => void;
  onUpdateMeals: (meals: Meal[]) => void;
  onMarkNotificationRead: (id: number) => void;
  onMarkAllNotificationsRead: () => void;
  defaultPrepTime: number;
  onUpdatePrepTime: (time: number) => void;
}) {

   const [activeOrderFilter, setActiveOrderFilter] = useState<
    "All" | OrderStatus
  >("All");

  const [showMenuManagement, setShowMenuManagement] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);

const unreadNotifications = notifications.filter(
  (notification) => !notification.read
);

const [editingMeal, setEditingMeal] = useState<Meal | null>(null);

const [mealForm, setMealForm] = useState({
  name: "",
  description: "",
  price: "",
  category: "Main Dishes",
  image: "",
  tag: "",
});

  const [searchTerm, setSearchTerm] = useState("");
const [sortOrder, setSortOrder] = useState<"newest" | "oldest">(
  "newest"
);

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  );

  const preparingOrders = orders.filter(
    (order) => order.status === "Preparing"
  );

  const completedOrders = orders.filter(
    (order) => order.status === "Completed"
  );

  const filteredOrders =
  activeOrderFilter === "All"
    ? orders
    : orders.filter(
        (order) => order.status === activeOrderFilter
      );

  function handleMealSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const newMeal: Meal = {
    id: editingMeal ? editingMeal.id : Date.now(),
    name: mealForm.name.trim(),
    description: mealForm.description.trim(),
    price: Number(mealForm.price),
    category: mealForm.category,
    image: mealForm.image.trim(),
    tag: mealForm.tag.trim(),
    available: editingMeal ? editingMeal.available : true,
  };

  if (editingMeal) {
    onUpdateMeals(
      menuMeals.map((meal) =>
        meal.id === editingMeal.id ? newMeal : meal
      )
    );
  } else {
    onUpdateMeals([...menuMeals, newMeal]);
  }

  setMealForm({
    name: "",
    description: "",
    price: "",
    category: "Main Dishes",
    image: "",
    tag: "",
  });

  setEditingMeal(null);
}

function handleEditMeal(meal: Meal) {
  setEditingMeal(meal);

  setMealForm({
    name: meal.name,
    description: meal.description,
    price: String(meal.price),
    category: meal.category,
    image: meal.image,
    tag: meal.tag,
  });

  setShowMenuManagement(true);
}

function handleDeleteMeal(id: number) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this meal?"
  );

  if (!confirmed) return;

  onUpdateMeals(menuMeals.filter((meal) => meal.id !== id));
}

function handleToggleAvailability(id: number) {
  onUpdateMeals(
    menuMeals.map((meal) =>
      meal.id === id
        ? { ...meal, available: !meal.available }
        : meal
    )
  );
}

  return (
    <div className="min-h-screen bg-[#F5F0E7] px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Dashboard Header */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#F07000]">
              Opuruiche Restaurant
            </p>

            <h1 className="text-3xl font-bold text-[#171717] md:text-4xl">
              Order Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage and track your restaurant orders.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowMenuManagement(!showMenuManagement)}
              className="btn-primary"
            >
              {showMenuManagement ? "View Orders" : "Manage Menu"}
            </button>

            <button
              onClick={onBack}
              className="rounded-xl border border-[#E8E1D7] bg-white px-5 py-3 font-semibold text-[#171717] transition hover:bg-[#FFE2C4]"
            >
              ← Back to Menu
            </button>
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative rounded-xl border border-[#E8E1D7] bg-white px-5 py-3 font-semibold text-[#171717] transition hover:bg-[#FFE2C4]"
            >
              Notifications

              {unreadNotifications.length > 0 && (
                <span className="ml-2 rounded-full bg-[#C52E1B] px-2 py-1 text-xs font-bold text-white">
                  {unreadNotifications.length}
                </span>
              )}
            </button>
          </div>
        </div>

{!showMenuManagement && (
  <div className="mb-6 rounded-2xl border border-[#E8E1D7] bg-white p-5">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h3 className="font-bold text-[#171717]">
          Preparation Time Settings
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Set the default estimated preparation time for new orders.
        </p>
      </div>

      <div>
        <select
          value={defaultPrepTime}
          onChange={(event) =>
            onUpdatePrepTime(Number(event.target.value))
          }
          className="rounded-xl border border-[#E8E1D7] bg-white px-4 py-3 text-sm font-semibold text-[#171717] outline-none focus:border-[#F07000]"
        >
          <option value={10}>10 minutes</option>
          <option value={15}>15 minutes</option>
          <option value={20}>20 minutes</option>
          <option value={25}>25 minutes</option>
          <option value={30}>30 minutes</option>
          <option value={40}>40 minutes</option>
          <option value={45}>45 minutes</option>
          <option value={60}>60 minutes</option>
        </select>
      </div>
    </div>
  </div>
)}

{showNotifications && !showMenuManagement && (
  <div className="mb-8 rounded-2xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2 className="text-xl font-bold text-[#171717]">
        Notifications
      </h2>

      {unreadNotifications.length > 0 && (
        <button
          type="button"
          onClick={onMarkAllNotificationsRead}
          className="text-sm font-semibold text-[#D95F00] transition hover:text-[#C52E1B]"
        >
          Mark all as read
        </button>
      )}
    </div>

    {notifications.length === 0 ? (
      <p className="text-sm text-gray-500">
        No notifications yet.
      </p>
    ) : (
      <div className="space-y-3">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`rounded-xl border p-4 ${
              notification.read
                ? "border-[#E8E1D7] bg-white"
                : "border-[#FFE2C4] bg-[#FFF8F0]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold text-[#171717]">
                  {notification.title}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  {notification.message}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  {new Date(notification.createdAt).toLocaleString()}
                </p>
              </div>

              {!notification.read && (
                <button
                  type="button"
                  onClick={() =>
                    onMarkNotificationRead(notification.id)
                  }
                  className="shrink-0 text-xs font-semibold text-[#D95F00] hover:text-[#C52E1B]"
                >
                  Mark as read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}


{!showMenuManagement && (
  <>
    {/* Statistics */}
    <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

      {[
        {
          title: "Total Orders",
          value: orders.length,
          icon: "📋",
        },
        {
          title: "Pending",
          value: pendingOrders.length,
          icon: "🕒",
        },
        {
          title: "Preparing",
          value: preparingOrders.length,
          icon: "👨‍🍳",
        },
        {
          title: "Completed",
          value: completedOrders.length,
          icon: "✅",
        },
      ].map((stat) => (
        <div
          key={stat.title}
          className="rounded-2xl border border-[#E8E1D7] bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              {stat.title}
            </p>

            <span className="text-2xl">{stat.icon}</span>
          </div>

          <h2 className="text-3xl font-bold text-[#171717]">
            {stat.value}
          </h2>
        </div>
      ))}

    </div>

    {/* Orders Section */}
    <div className="rounded-2xl border border-[#E8E1D7] bg-white p-6 shadow-sm">

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#171717]">
            Customer Orders
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            View and manage incoming orders.
          </p>
        </div>

        <span className="rounded-full bg-[#FFE2C4] px-4 py-2 text-sm font-semibold text-[#D95F00]">
          {orders.length} Orders
        </span>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {(["All", "Pending", "Preparing", "Ready", "Completed", "Cancelled"] as const).map(
          (filter) => (
            <button
              key={filter}
              onClick={() => setActiveOrderFilter(filter)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeOrderFilter === filter
                  ? "bg-[#F07000] text-white"
                  : "border border-[#E8E1D7] bg-white text-[#171717] hover:border-[#F07000] hover:text-[#F07000]"
              }`}
            >
              {filter}
            </button>
          )
        )}
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <input
            type="text"
            placeholder="Search by customer, phone or order reference..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="w-full rounded-xl border border-[#E8E1D7] bg-white px-4 py-3 text-sm text-[#171717] outline-none transition focus:border-[#F07000] focus:ring-2 focus:ring-[#F07000]/20"
          />
        </div>

        <select
          value={sortOrder}
          onChange={(event) =>
            setSortOrder(event.target.value as "newest" | "oldest")
          }
          className="rounded-xl border border-[#E8E1D7] bg-white px-4 py-3 text-sm font-medium text-[#171717] outline-none transition focus:border-[#F07000]"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="py-16 text-center">
          <div className="mb-4 text-5xl">🛍️</div>

          <h3 className="text-lg font-bold text-[#171717]">
            No orders yet
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Customer orders will appear here when they check out.
          </p>
        </div>
      ) : (
        <div className="space-y-5">

          {filteredOrders.map((order) => (
            <div
              key={order.reference}
              className="rounded-xl border border-[#E8E1D7] p-5"
            >

              <div className="mb-5 flex flex-wrap items-start justify-between gap-4">

                <div>
                  <p className="text-sm font-bold text-[#F07000]">
                    {order.reference}
                  </p>

                  <h3 className="mt-1 text-lg font-bold text-[#171717]">
                    {order.name}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {order.phone}
                  </p>
                </div>

                <span className="rounded-full bg-[#FFE2C4] px-4 py-2 text-xs font-bold text-[#D95F00]">
                  {order.status}
                </span>

              </div>

              <div className="mb-5 grid grid-cols-1 gap-3 text-sm text-gray-600 sm:grid-cols-2">

                <p>
                  <strong>Order type:</strong>{" "}
                  {order.type === "dine-in" ? "Dine In" : "Takeaway"}
                </p>

                {order.tableNumber && (
                  <p>
                    <strong>Table:</strong> {order.tableNumber}
                  </p>
                )}

                <p>
                  <strong>Total:</strong> {formatPrice(order.total)}
                </p>

                <p>
                  <strong>Time:</strong>{" "}
                  {new Date(order.createdAt).toLocaleString()}
                </p>

              </div>

              <div className="mb-5 rounded-lg bg-[#F5F0E7] p-4">

                <p className="mb-3 text-sm font-bold text-[#171717]">
                  Ordered Items
                </p>

                {order.items.map((item) => (
                  <div
                    key={item.meal.id}
                    className="mb-2 flex justify-between gap-3 text-sm text-gray-600"
                  >
                    <span>
                      {item.meal.name} × {item.quantity}
                    </span>

                    <span>
                      {formatPrice(item.meal.price * item.quantity)}
                    </span>
                  </div>
                ))}

              </div>

              {order.instructions && (
                <div className="mb-5 text-sm text-gray-600">
                  <strong>Special instructions:</strong>{" "}
                  {order.instructions}
                </div>
              )}

              <div className="mb-6 rounded-xl border border-[#E8E1D7] bg-[#FAF8F4] p-4">
              <h3 className="mb-4 font-bold text-[#171717]">
                Order Activity
              </h3>

              {(order.activities ?? []).length === 0 ? (
                <p className="text-sm text-gray-500">
                  No activity history available for this order.
                </p>
              ) : (
                <div className="space-y-4">
                  {[...(order.activities ?? [])]
                    .reverse()
                    .map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-start gap-3"
                      >
                        <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#F07000]" />

                        <div>
                          <p className="text-sm font-semibold text-[#171717]">
                            {activity.status}
                          </p>

                          <p className="text-sm text-gray-600">
                            {activity.message}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {new Date(activity.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

              {order.status !== "Completed" &&
                order.status !== "Cancelled" && (
                  <div className="flex flex-wrap gap-3">

                    {order.status === "Pending" && (
                      <button
                        onClick={() =>
                          onUpdateStatus(order.reference, "Preparing")
                        }
                        className="btn-primary"
                      >
                        Start Preparing
                      </button>
                    )}

                    {order.status === "Preparing" && (
                      <button
                        onClick={() =>
                          onUpdateStatus(order.reference, "Ready")
                        }
                        className="btn-primary"
                      >
                        Mark as Ready
                      </button>
                    )}

                    {order.status === "Ready" && (
                      <button
                        onClick={() =>
                          onUpdateStatus(order.reference, "Completed")
                        }
                        className="btn-primary"
                      >
                        Complete Order
                      </button>
                    )}

                    <button
                      onClick={() =>
                        onUpdateStatus(order.reference, "Cancelled")
                      }
                      className="rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Cancel Order
                    </button>

                  </div>
                )}

            </div>
          ))}

        </div>
      )}

    </div>
  </>
)}


        {showMenuManagement && (
          <div className="space-y-8">

            {/* Menu Management Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#171717]">
                  Menu Management
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Add, update and manage your restaurant meals.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingMeal(null);
                  setMealForm({
                    name: "",
                    description: "",
                    price: "",
                    category: "Main Dishes",
                    image: "",
                    tag: "",
                  });
                }}
                className="btn-primary"
              >
                + Add New Meal
              </button>
            </div>

            {/* Meal Form */}
            <div className="rounded-2xl border border-[#E8E1D7] bg-white p-6 shadow-sm">
              <h3 className="mb-6 text-xl font-bold text-[#171717]">
                {editingMeal ? "Edit Meal Details" : "Add a New Meal"}
              </h3>

              <form onSubmit={handleMealSubmit} className="space-y-5">

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#171717]">
                      Meal Name
                    </label>
                    <input
                      type="text"
                      required
                      value={mealForm.name}
                      onChange={(event) =>
                        setMealForm({
                          ...mealForm,
                          name: event.target.value,
                        })
                      }
                      placeholder="e.g. Special Fried Rice"
                      className="w-full rounded-xl border border-[#E8E1D7] px-4 py-3 text-sm outline-none transition focus:border-[#F07000]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#171717]">
                      Price (₦)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={mealForm.price}
                      onChange={(event) =>
                        setMealForm({
                          ...mealForm,
                          price: event.target.value,
                        })
                      }
                      placeholder="e.g. 8500"
                      className="w-full rounded-xl border border-[#E8E1D7] px-4 py-3 text-sm outline-none transition focus:border-[#F07000]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#171717]">
                      Category
                    </label>
                    <select
                      value={mealForm.category}
                      onChange={(event) =>
                        setMealForm({
                          ...mealForm,
                          category: event.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#E8E1D7] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#F07000]"
                    >
                      <option value="Main Dishes">Main Dishes</option>
                      <option value="Rice">Rice</option>
                      <option value="Seafood">Seafood</option>
                      <option value="Drinks">Drinks</option>
                      <option value="Desserts">Desserts</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#171717]">
                      Meal Tag
                    </label>
                    <input
                      type="text"
                      value={mealForm.tag}
                      onChange={(event) =>
                        setMealForm({
                          ...mealForm,
                          tag: event.target.value,
                        })
                      }
                      placeholder="e.g. Bestseller (optional)"
                      className="w-full rounded-xl border border-[#E8E1D7] px-4 py-3 text-sm outline-none transition focus:border-[#F07000]"
                    />
                  </div>

                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#171717]">
                    Description
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={mealForm.description}
                    onChange={(event) =>
                      setMealForm({
                        ...mealForm,
                        description: event.target.value,
                      })
                    }
                    placeholder="Describe the meal..."
                    className="w-full rounded-xl border border-[#E8E1D7] px-4 py-3 text-sm outline-none transition focus:border-[#F07000]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#171717]">
                    Meal Image URL
                  </label>
                  <input
                    type="url"
                    required
                    value={mealForm.image}
                    onChange={(event) =>
                      setMealForm({
                        ...mealForm,
                        image: event.target.value,
                      })
                    }
                    placeholder="https://example.com/meal-image.jpg"
                    className="w-full rounded-xl border border-[#E8E1D7] px-4 py-3 text-sm outline-none transition focus:border-[#F07000]"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button type="submit" className="btn-primary">
                    {editingMeal ? "Save Changes" : "Add Meal"}
                  </button>

                  {editingMeal && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMeal(null);
                        setMealForm({
                          name: "",
                          description: "",
                          price: "",
                          category: "Main Dishes",
                          image: "",
                          tag: "",
                        });
                      }}
                      className="rounded-xl border border-[#E8E1D7] px-5 py-3 font-semibold text-[#171717] transition hover:bg-[#F5F0E7]"
                    >
                      Cancel Editing
                    </button>
                  )}
                </div>

              </form>
            </div>

            {/* Existing Menu Items */}
            <div>
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-xl font-bold text-[#171717]">
                  Restaurant Menu
                </h3>

                <span className="text-sm font-medium text-gray-500">
                  {menuMeals.length} Meals
                </span>
              </div>

              {menuMeals.length === 0 ? (
                <div className="rounded-2xl border border-[#E8E1D7] bg-white py-16 text-center">
                  <div className="mb-4 text-5xl">🍽️</div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    No meals added yet
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Add your first meal using the form above.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">

                  {menuMeals.map((meal) => (
                    <div
                      key={meal.id}
                      className="overflow-hidden rounded-2xl border border-[#E8E1D7] bg-white shadow-sm"
                    >
                      <img
                        src={meal.image}
                        alt={meal.name}
                        className="h-48 w-full object-cover"
                      />

                      <div className="p-5">

                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div>
                            <h4 className="text-lg font-bold text-[#171717]">
                              {meal.name}
                            </h4>
                            <p className="mt-1 text-sm text-gray-500">
                              {meal.category}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              meal.available
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {meal.available ? "Available" : "Unavailable"}
                          </span>
                        </div>

                        <p className="mb-3 text-sm leading-6 text-gray-500">
                          {meal.description}
                        </p>

                        <p className="mb-5 text-lg font-bold text-[#F07000]">
                          {formatPrice(meal.price)}
                        </p>

                        <div className="flex flex-wrap gap-2">

                          <button
                            type="button"
                            onClick={() => handleEditMeal(meal)}
                            className="rounded-lg border border-[#E8E1D7] px-3 py-2 text-sm font-semibold text-[#171717] transition hover:bg-[#F5F0E7]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(meal.id)}
                            className="rounded-lg border border-[#E8E1D7] px-3 py-2 text-sm font-semibold text-[#171717] transition hover:bg-[#F5F0E7]"
                          >
                            {meal.available ? "Mark Unavailable" : "Mark Available"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteMeal(meal.id)}
                            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                          >
                            Delete
                          </button>

                        </div>

                      </div>
                    </div>
                  ))}

                </div>
              )}
            </div>

          </div>
        )}


      </div>
    </div>
  );
}


export default function Home() {
    // HERO SCROLL ANIMATION
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start end", "end start"],
  });

  const foodY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [80, 0, -80]
  );

  const foodRotate = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [-20, 0, 20]
  );

  const foodScale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [0.85, 1, 0.9]
  );
  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
const [orderType, setOrderType] = useState<"dine-in" | "takeaway">("dine-in");

const [customerName, setCustomerName] = useState("");
const [customerPhone, setCustomerPhone] = useState("");
const [tableNumber, setTableNumber] = useState("");
const [specialInstructions, setSpecialInstructions] = useState("");

const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

const [referenceCopied, setReferenceCopied] = useState(false);


const [trackingOpen, setTrackingOpen] = useState(false);

const [trackingReference, setTrackingReference] = useState("");
const [trackingPhone, setTrackingPhone] = useState("");

const [trackingResult, setTrackingResult] = useState<Order | null>(null);
const [showFullTimeline, setShowFullTimeline] = useState(false);
const [trackingError, setTrackingError] = useState("");


const [orders, setOrders] = useState<Order[]>([]);
const [defaultPrepTime, setDefaultPrepTime] = useState(25);
const [prepTimeLoaded, setPrepTimeLoaded] = useState(false);

useEffect(() => {
  const savedPrepTime = localStorage.getItem(
    "opuruiche_default_prep_time"
  );

  if (savedPrepTime) {
    const parsedPrepTime = Number(savedPrepTime);

    if (
      Number.isFinite(parsedPrepTime) &&
      parsedPrepTime > 0
    ) {
      setDefaultPrepTime(parsedPrepTime);
    }
  }

  setPrepTimeLoaded(true);
}, []);


useEffect(() => {
  if (!prepTimeLoaded) return;

  localStorage.setItem(
    "opuruiche_default_prep_time",
    String(defaultPrepTime)
  );
}, [defaultPrepTime, prepTimeLoaded]);


const [notifications, setNotifications] = useState<
  RestaurantNotification[]
>([]);
const [notificationsLoaded, setNotificationsLoaded] = useState(false);
const [menuMeals, setMenuMeals] = useState<Meal[]>(meals);
const [menuLoaded, setMenuLoaded] = useState(false);
const [ordersLoaded, setOrdersLoaded] = useState(false);
const [showAdmin, setShowAdmin] = useState(false);
const [activeOrderFilter, setActiveOrderFilter] = useState<
  "All" | OrderStatus
>("All");

const [searchTerm, setSearchTerm] = useState("");
const [sortOrder, setSortOrder] = useState<"newest" | "oldest">(
  "newest"
);



useEffect(() => {
  const savedNotifications = localStorage.getItem(
    "opuruiche_notifications"
  );

  if (savedNotifications) {
    try {
      setNotifications(JSON.parse(savedNotifications));
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  }

  setNotificationsLoaded(true);
}, []);


useEffect(() => {
  if (!notificationsLoaded) return;

  localStorage.setItem(
    "opuruiche_notifications",
    JSON.stringify(notifications)
  );
}, [notifications, notificationsLoaded]);



// Load saved orders when the page opens
useEffect(() => {
  const savedOrders = localStorage.getItem("opuruiche_orders");

  if (savedOrders) {
    try {
      setOrders(JSON.parse(savedOrders));
    } catch (error) {
      console.error("Could not load saved orders:", error);
    }
  }

  setOrdersLoaded(true);
}, []);

// Save orders whenever they change
useEffect(() => {
  if (!ordersLoaded) return;

  localStorage.setItem("opuruiche_orders", JSON.stringify(orders));
}, [orders, ordersLoaded]);

// Load saved menu when the page opens
useEffect(() => {
  const savedMenu = localStorage.getItem("opuruiche_menu");

  if (savedMenu) {
    try {
      const parsedMeals: Meal[] = JSON.parse(savedMenu);

      setMenuMeals(
        parsedMeals.map((meal) => ({
          ...meal,
          available: meal.available ?? true,
        }))
      );
    } catch (error) {
      console.error("Could not load saved menu:", error);
    }
  }

  setMenuLoaded(true);
}, []);

// Save menu whenever it changes
useEffect(() => {
  if (!menuLoaded) return;

  localStorage.setItem("opuruiche_menu", JSON.stringify(menuMeals));
}, [menuMeals, menuLoaded]);

function placeOrder(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (cart.length === 0) return;


const unavailableItems = cart.filter(({ meal }) => {
  const currentMeal = menuMeals.find(
    (item) => item.id === meal.id
  );

  return !currentMeal || !currentMeal.available;
});

if (unavailableItems.length > 0) {
  const mealNames = unavailableItems
    .map((item) => item.meal.name)
    .join(", ");

  window.alert(
    `Sorry, the following meal(s) are no longer available: ${mealNames}. Please update your cart before proceeding.`
  );

  return;
}


const order: Order = {
  reference: `OP-${Date.now().toString().slice(-8)}`,
  name: customerName.trim(),
  phone: customerPhone.trim(),
  total: cartTotal,
  type: orderType,
  tableNumber: orderType === "dine-in" ? tableNumber.trim() : "",
  instructions: specialInstructions.trim(),
  items: [...cart],
  status: "Pending",
  createdAt: new Date().toISOString(),

  estimatedPrepTime: defaultPrepTime,
  estimatedReadyAt: new Date(
    Date.now() + defaultPrepTime * 60 * 1000
  ).toISOString(),

  activities: [
    {
      id: Date.now(),
      status: "Pending",
      message: "Order placed successfully.",
      createdAt: new Date().toISOString(),
    },
  ],
  };

  setOrders((previousOrders) => [order, ...previousOrders]);

setNotifications((previousNotifications) => [
  {
    id: Date.now(),
    orderReference: order.reference,
    title: "New Order Received",
    message: `Order ${order.reference} is awaiting preparation.`,
    createdAt: new Date().toISOString(),
    read: false,
  },
  ...previousNotifications,
]);

  setReferenceCopied(false);

  setConfirmedOrder(order);

  setCart([]);
  setCheckoutOpen(false);
  setCartOpen(false);

  setCustomerName("");
  setCustomerPhone("");
  setTableNumber("");
  setSpecialInstructions("");
}


function handleTrackOrder(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  setTrackingError("");
  setTrackingResult(null);

  const matchedOrder = orders.find(
    (order) =>
      order.reference.toLowerCase() ===
        trackingReference.trim().toLowerCase() &&
      order.phone === trackingPhone.trim()
  );

  if (!matchedOrder) {
    setTrackingError(
      "We couldn't find an order matching those details. Please check your order reference and phone number."
    );
    return;
  }

  setTrackingResult(matchedOrder);
}


useEffect(() => {
  if (!trackingResult) return;

  const updatedOrder = orders.find(
    (order) => order.reference === trackingResult.reference
  );

  if (updatedOrder && updatedOrder !== trackingResult) {
    setTrackingResult(updatedOrder);
  }
}, [orders, trackingResult]);





 
const availableMeals = menuMeals.filter(
  (meal) => meal.available
);

const filteredMeals =
  activeCategory === "All"
    ? availableMeals
    : availableMeals.filter(
        (meal) => meal.category === activeCategory
      );


const filteredOrders = orders
  .filter((order) => {
    const matchesStatus =
      activeOrderFilter === "All" ||
      order.status === activeOrderFilter;

    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      order.name.toLowerCase().includes(search) ||
      order.reference.toLowerCase().includes(search) ||
      order.phone.toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  })
  .sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();

    return sortOrder === "newest"
      ? dateB - dateA
      : dateA - dateB;
  }); 

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.meal.price * item.quantity,
    0
  );

  function addToCart(meal: Meal, quantity = 1) {
    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (item) => item.meal.id === meal.id
      );

      if (existingItem) {
        return previousCart.map((item) =>
          item.meal.id === meal.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...previousCart, { meal, quantity }];
    });

    setCheckoutMessage("");
    setSelectedMeal(null);
    setDetailQuantity(1);
  }

  function updateQuantity(mealId: number, change: number) {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.meal.id === mealId
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(mealId: number) {
    setCart((previousCart) =>
      previousCart.filter((item) => item.meal.id !== mealId)
    );
  }

  function openMealDetails(meal: Meal) {
    setSelectedMeal(meal);
    setDetailQuantity(1);
  }


function updateOrderStatus(
  reference: string,
  status: OrderStatus
) {
  const currentOrder = orders.find(
    (order) => order.reference === reference
  );

  const activityMessages: Record<OrderStatus, string> = {
  Pending: "Order is awaiting preparation.",
  Preparing: "Restaurant staff started preparing this order.",
  Ready: "Order is ready for collection.",
  Completed: "Order has been completed successfully.",
  Cancelled: "Order has been cancelled.",
};

setOrders((previousOrders) =>
  previousOrders.map((order) =>
    order.reference === reference
      ? {
          ...order,
          status,
          activities: [
            ...(order.activities ?? []),
            {
              id: Date.now(),
              status,
              message: activityMessages[status],
              createdAt: new Date().toISOString(),
            },
          ],
        }
      : order
  )
);

  if (
    status === "Cancelled" &&
    currentOrder &&
    currentOrder.status !== "Cancelled"
  ) {
    setNotifications((previousNotifications) => [
      {
        id: Date.now(),
        orderReference: reference,
        title: "Order Cancelled",
        message: `Order ${reference} has been cancelled.`,
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...previousNotifications,
    ]);
  }
}


return showAdmin ? (
  <AdminDashboard
  orders={orders}
  menuMeals={menuMeals}
  notifications={notifications}
  defaultPrepTime={defaultPrepTime}
  onUpdatePrepTime={setDefaultPrepTime}
  onBack={() => setShowAdmin(false)}
  onUpdateStatus={updateOrderStatus}
  onUpdateMeals={setMenuMeals}
  onMarkNotificationRead={(id) =>
    setNotifications((previousNotifications) =>
      previousNotifications.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    )
  }
  onMarkAllNotificationsRead={() =>
    setNotifications((previousNotifications) =>
      previousNotifications.map((notification) => ({
        ...notification,
        read: true,
      }))
    )
  }
  />
) : (
    <main className="min-h-screen bg-[#F5F0E7] text-[#171717]">







      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#E8E1D7] bg-[#F5F0E7]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">

          <a href="#" className="flex flex-col">
            <span className="text-2xl font-extrabold text-[#C52E1B]">
              Opuruiche
            </span>
            <span className="text-[10px] tracking-[3px] text-[#777]">
              A ROYAL DINING EXPERIENCE
            </span>
          </a>

          <nav className="hidden gap-8 text-sm font-medium md:flex">
            <a href="#" className="hover:text-[#F07000]">Home</a>
            <a href="#menu" className="hover:text-[#F07000]">Our Menu</a>
            <a href="#about" className="hover:text-[#F07000]">About Us</a>
            <button
              onClick={() => setShowAdmin(true)}
              className="text-sm font-semibold text-[#171717] hover:text-[#F07000] transition"
            >
              Staff Dashboard
            </button>
          </nav>

          
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setTrackingOpen(true);
                setTrackingResult(null);
                setTrackingError("");
              }}
              className="rounded-xl border border-[#E8E1D7] bg-white px-4 py-3 text-sm font-bold text-[#171717] transition hover:bg-[#FFE2C4]"
            >
              Track Order
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="rounded-xl bg-[#F07000] px-5 py-3 text-sm font-bold text-[#fff] transition hover:bg-[#D95F00]"
            >
              Cart ({cartCount})
            </button>
          </div>


        </div>
      </header>







      {/* HERO */}
      
{/* HERO SECTION */}
<section ref={heroRef} className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 md:grid-cols-2 md:px-10 md:py-20">

  <div>
    <span className="inline-block rounded-full bg-[#FFE2C4] px-4 py-2 text-xs font-bold text-[#C52E1B]">
      WELCOME TO OPURUICHE
    </span>

    <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
      Good food.
      <br />
      Great moments.
      <br />
      <span className="text-[#F07000]">
        Royal experience.
      </span>
    </h1>

    <p className="mt-5 max-w-md leading-7 text-[#777]">
      Discover exceptional dining, explore our delicious menu
      and experience your favourite meals in a whole new way.
    </p>

    <div className="mt-8 flex flex-wrap gap-4">
      <a
        href="#menu"
        className="rounded-xl bg-[#F07000] px-7 py-4 font-bold text-[#fff] transition hover:bg-[#D95F00]"
      >
        Explore Our Menu →
      </a>

      <a
        href="#about"
        className="rounded-xl border border-[#D9D2C8] px-7 py-4 font-semibold"
      >
        Discover Opuruiche
      </a>
    </div>

    <div className="mt-10 flex gap-8">
      <div>
        <p className="text-2xl font-extrabold">Fresh</p>
        <p className="text-xs text-[#777]">Quality ingredients</p>
      </div>

      <div>
        <p className="text-2xl font-extrabold">Unique</p>
        <p className="text-xs text-[#777]">Dining experience</p>
      </div>
    </div>
  </div>

  <div className="relative">
    <div className="absolute -inset-3 rotate-3 rounded-[35px] bg-[#F07000]/15" />

    <motion.img
  src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1200"
  alt="Beautifully presented restaurant meal"
  style={{
    y: foodY,
    rotate: foodRotate,
    scale: foodScale,
  }}
  className="relative h-[350px] w-full rounded-[30px] object-cover shadow-xl md:h-[470px]"
/>

    <div className="absolute bottom-5 left-5 rounded-2xl bg-white px-5 py-4 shadow-lg">
      <p className="text-xs text-[#777]">Your next favourite meal</p>
      <p className="font-bold text-[#C52E1B]">Starts here.</p>
    </div>
  </div>

</section>








      {/* MENU */}
      <section id="menu" className="bg-white px-5 py-16 md:px-10">

        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <span className="text-xs font-bold tracking-[3px] text-[#F07000]">
              TASTE THE DIFFERENCE
            </span>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              Explore Our Menu
            </h2>
            <p className="mt-3 text-sm text-[#777]">
              Delicious meals, thoughtfully prepared for you.
            </p>
          </div>

          {/* CATEGORY FILTERS */}
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-5 py-3 text-sm font-semibold ${
                  activeCategory === category
                    ? "bg-[#F07000] text-[#fff]"
                    : "bg-[#F5F0E7] text-[#555] hover:bg-[#FFE2C4]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* FOOD CARDS */}
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {filteredMeals.map((meal) => (
              <article
                key={meal.id}
                className="overflow-hidden rounded-2xl border border-[#E8E1D7] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <button
                  onClick={() => openMealDetails(meal)}
                  className="relative block w-full text-left"
                >
                  <img
                    src={meal.image}
                    alt={meal.name}
                    className="h-52 w-full object-cover"
                  />


                  {meal.tag && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#F07000] px-3 py-2 text-xs font-bold text-[#fff]">
                      {meal.tag}
                    </span>
                  )}
                </button>

                <div className="p-5">
                  <button
                    onClick={() => openMealDetails(meal)}
                    className="text-left font-bold hover:text-[#C52E1B]"
                  >
                    {meal.name}
                  </button>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-[#777]">
                    {meal.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-lg font-extrabold">
                      {formatPrice(meal.price)}
                    </span>

                    <button
                      onClick={() => addToCart(meal)}
                      aria-label={`Add ${meal.name} to cart`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F07000] text-xl font-bold hover:bg-[#D95F00] text-[#fff]"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => openMealDetails(meal)}
                    className="mt-4 w-full rounded-lg border border-[#E8E1D7] py-2 text-sm font-semibold hover:bg-[#F5F0E7]"
                  >
                    View Details
                  </button>
                </div>
              </article>
            ))}
          </div>

        </div>
      </section>








      {/* AR PROMOTION */}
      
{/* AR PROMOTION */}
<section className="bg-[#171717] px-5 py-16 text-white md:px-10 md:py-20">
  <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">

    <div>
      <span className="text-xs font-bold tracking-[3px] text-[#F07000]">
        A NEW WAY TO EXPERIENCE FOOD
      </span>

      <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
        See your food
        <br />
        before it arrives.
      </h2>

      <p className="mt-5 max-w-md leading-7 text-gray-400">
        Explore our meals in 3D and experience the future
        of dining with augmented reality.
      </p>

      <button className="mt-8 rounded-xl bg-[#F07000] px-7 py-4 font-bold text-[#fff]">
        Discover AR Dining
      </button>
    </div>

    <div className="flex min-h-64 items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-8">
      <div className="text-center">
        <div className="text-6xl">✦</div>
        <p className="mt-4 text-xl font-bold">
          Food in a new dimension.
        </p>
        <p className="mt-2 text-sm text-gray-400">
          Your dining experience is about to change.
        </p>
      </div>
    </div>

  </div>
</section>

      {/* FOOTER */}
      <footer id="about" className="bg-[#F5F0E7] px-5 py-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 md:flex-row">
          <div>
            <h3 className="text-xl font-extrabold text-[#C52E1B]">
              Opuruiche
            </h3>
            <p className="mt-2 text-sm text-[#777]">
              A royal dining experience.
            </p>
          </div>
          <p className="text-sm text-[#777]">
            © 2026 Opuruiche Restaurant.          </p>
          <p className="text-sm font-semibold">
            Powered by <span className="text-[#F07000]"> <a href="http://www.behance.net/wealth_studio" target="blank">Wealth Studio</a> </span>
          </p>
        </div>
      </footer>

      {/* FOOD DETAILS MODAL */}
      {selectedMeal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedMeal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedMeal.name}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedMeal.image}
              alt={selectedMeal.name}
              className="h-64 w-full object-cover"
            />

            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-2xl font-extrabold">
                  {selectedMeal.name}
                </h2>

                <button
                  onClick={() => setSelectedMeal(null)}
                  aria-label="Close food details"
                  className="rounded-full bg-[#F5F0E7] px-3 py-2"
                >
                  ✕
                </button>
              </div>

              <p className="mt-3 leading-7 text-[#777]">
                {selectedMeal.description}
              </p>

              <p className="mt-5 text-2xl font-extrabold text-[#C52E1B]">
                {formatPrice(selectedMeal.price)}
              </p>

              <div className="mt-6 flex items-center justify-between">
                <span className="font-semibold">Quantity</span>

                <div className="flex items-center gap-4">
                  <button
                    onClick={() =>
                      setDetailQuantity((quantity) =>
                        Math.max(1, quantity - 1)
                      )
                    }
                    className="h-10 w-10 rounded-lg bg-[#F5F0E7] text-xl"
                  >
                    −
                  </button>

                  <span className="font-bold">{detailQuantity}</span>

                  <button
                    onClick={() =>
                      setDetailQuantity((quantity) => quantity + 1)
                    }
                    className="h-10 w-10 rounded-lg bg-[#F5F0E7] text-xl"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={() => addToCart(selectedMeal, detailQuantity)}
                className="mt-7 w-full rounded-xl bg-[#F07000] py-4 font-bold hover:bg-[#D95F00]"
              >
                Add to Cart · {formatPrice(selectedMeal.price * detailQuantity)}
              </button>
            </div>
          </div>
        </div>
      )}



      

      {/* SHOPPING CART DRAWER */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/50"
          onClick={() => setCartOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-xl font-extrabold">Your Cart</h2>
                <p className="text-sm text-[#777]">
                  {cartCount} item(s) selected
                </p>
              </div>

              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping cart"
                className="rounded-full bg-[#F5F0E7] px-3 py-2 text-[#fff]" 
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="py-20 text-center">
                  <div className="text-5xl">🛒</div>
                  <h3 className="mt-5 font-bold">Your cart is empty</h3>
                  <p className="mt-2 text-sm text-[#777]">
                    Explore our menu and add your favourite meals.
                  </p>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="mt-6 rounded-xl bg-[#F07000] px-6 py-3 font-bold text-[#fff]"
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {cart.map((item) => (
                    <div
                      key={item.meal.id}
                      className="flex gap-4 border-b border-[#E8E1D7] pb-5"
                    >
                      <img
                        src={item.meal.image}
                        alt={item.meal.name}
                        className="h-20 w-20 rounded-xl object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold">{item.meal.name}</h3>

                        <p className="mt-1 text-sm font-semibold text-[#C52E1B]">
                          {formatPrice(item.meal.price * item.quantity)}
                        </p>

                        <div className="mt-3 flex items-center gap-3">
                          <button
                            onClick={() => updateQuantity(item.meal.id, -1)}
                            className="h-8 w-8 rounded-lg bg-[#F5F0E7]"
                          >
                            −
                          </button>

                          <span className="text-sm font-bold">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() => updateQuantity(item.meal.id, 1)}
                            className="h-8 w-8 rounded-lg bg-[#F5F0E7] text-[#fff]"
                          >
                            +
                          </button>

                          <button
                            onClick={() => removeFromCart(item.meal.id)}
                            className="ml-auto text-xs font-semibold text-[#C52E1B]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t p-5">
                <div className="flex justify-between text-lg font-extrabold">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>

                <p className="mt-2 text-xs text-[#777]">
                  Delivery charges and applicable fees, if any, will be
                  calculated at checkout.
                </p>

                
                <button
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutOpen(true);
                    }}
                  className="mt-5 w-full rounded-xl bg-[#F07000] text-[#fff] py-4 font-bold"
                  >
                    Continue to Checkout
                    <span> →</span>
              </button>

                {checkoutMessage && (
                  <p role="status" className="mt-3 text-sm text-[#278A32]">
                    {checkoutMessage}
                  </p>
                )}
              </div>
            )}
          </aside>
        </div>
      )}


{/* CHECKOUT MODAL */}
{checkoutOpen && (
  <div
    className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4"
    onClick={() => setCheckoutOpen(false)}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
      className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b p-6">
        <div>
          <span className="text-xs font-bold tracking-widest text-[#F07000]">
            OPURUICHE
          </span>
          <h2 className="mt-1 text-2xl font-extrabold">
            Complete Your Order
          </h2>
          <p className="mt-1 text-sm text-[#777]">
            Just a few details before we prepare your meal.
          </p>
        </div>

        <button
          onClick={() => setCheckoutOpen(false)}
          aria-label="Close checkout"
          className="rounded-full bg-[#F5F0E7] px-3 py-2"
        >
          ✕
        </button>
      </div>

      <form onSubmit={placeOrder} className="space-y-6 p-6">

        {/* DINING OPTION */}
        <div>
          <label className="mb-3 block font-bold">
            How would you like your order?
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setOrderType("dine-in")}
              className={`rounded-xl border p-4 text-left transition ${
                orderType === "dine-in"
                  ? "border-[#F07000] bg-[#FFF0E2]"
                  : "border-[#E8E1D7] hover:border-[#F07000]"
              }`}
            >
              <span className="text-2xl">🍽️</span>
              <p className="mt-2 font-bold">Dine-in</p>
              <p className="mt-1 text-xs text-[#777]">
                Enjoy your meal with us here.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setOrderType("takeaway")}
              className={`rounded-xl border p-4 text-left transition ${
                orderType === "takeaway"
                  ? "border-[#F07000] bg-[#FFF0E2]"
                  : "border-[#E8E1D7] hover:border-[#F07000]"
              }`}
            >
              <span className="text-2xl">🥡</span>
              <p className="mt-2 font-bold">Takeaway</p>
              <p className="mt-1 text-xs text-[#777]">
                Collect your order in package.
              </p>
            </button>
          </div>
        </div>

        {/* CUSTOMER INFORMATION */}
        <div className="space-y-4">
          <h3 className="font-bold">Customer Information</h3>

          <div>
            <label
              htmlFor="customerName"
              className="mb-2 block text-sm font-semibold"
            >
              Full Name
            </label>
            <input
              id="customerName"
              type="text"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Enter your full name"
              required
              className="w-full rounded-xl border border-[#E8E1D7] p-4 outline-none transition focus:border-[#F07000]"
            />
          </div>

          <div>
            <label
              htmlFor="customerPhone"
              className="mb-2 block text-sm font-semibold"
            >
              Phone Number
            </label>
            <input
              id="customerPhone"
              type="tel"
              value={customerPhone}
              onChange={(event) => setCustomerPhone(event.target.value)}
              placeholder="e.g. 08012345678"
              required
              pattern="[0-9+() -]{7,20}"
              className="w-full rounded-xl border border-[#E8E1D7] p-4 outline-none transition focus:border-[#F07000]"
            />
          </div>

          {orderType === "dine-in" && (
            <div>
              <label
                htmlFor="tableNumber"
                className="mb-2 block text-sm font-semibold"
              >
                Table Number
              </label>
              <input
                id="tableNumber"
                type="text"
                value={tableNumber}
                onChange={(event) => setTableNumber(event.target.value)}
                placeholder="Enter your table number"
                required
                className="w-full rounded-xl border border-[#E8E1D7] p-4 outline-none transition focus:border-[#F07000]"
              />
            </div>
          )}
        </div>

        {/* SPECIAL INSTRUCTIONS */}
        <div>
          <label
            htmlFor="specialInstructions"
            className="mb-2 block text-sm font-semibold"
          >
            Special Instructions (Optional)
          </label>
          <textarea
            id="specialInstructions"
            value={specialInstructions}
            onChange={(event) =>
              setSpecialInstructions(event.target.value)
            }
            placeholder="Any special requests for your meal?"
            rows={3}
            className="w-full resize-none rounded-xl border border-[#E8E1D7] p-4 outline-none transition focus:border-[#F07000]"
          />
        </div>

        {/* ORDER SUMMARY */}
        <div className="rounded-2xl bg-[#F5F0E7] p-5">
          <h3 className="font-bold">Order Summary</h3>

          <div className="mt-4 space-y-3">
            {cart.map((item) => (
              <div
                key={item.meal.id}
                className="flex justify-between gap-4 text-sm"
              >
                <span>
                  {item.meal.name} × {item.quantity}
                </span>
                <span className="font-semibold">
                  {formatPrice(item.meal.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between border-t border-[#D9D2C8] pt-4 text-lg font-extrabold">
            <span>Total</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
        </div>

        {/* PAYMENT INFORMATION */}
        <div className="rounded-xl border border-[#E8E1D7] p-4">
          <p className="font-bold">Payment Method</p>
          <p className="mt-1 text-xs text-[#777]">
            Pay at the restaurant when your order is ready.
          </p>
        </div>

        <button
          type="submit"
          disabled={cart.length === 0}
          className="btn-primary w-full"
        >
          Place Order
          <span>→</span>
        </button>

        <p className="text-center text-xs text-[#777]">
          Please review your order details before submitting.
        </p>
      </form>
    </div>
  </div>
)}

{/* ORDER CONFIRMATION */}

{trackingOpen && (
  <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 p-4">
    <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">

      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#F07000]">
            OPURUICHE
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-[#171717]">
            Track Your Order
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setTrackingOpen(false);
            setTrackingResult(null);
            setTrackingError("");
          }}
          className="text-2xl text-gray-400 hover:text-[#171717]"
        >
          ×
        </button>
      </div>

      {!trackingResult ? (
        <form onSubmit={handleTrackOrder} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#171717]">
              Order Reference
            </label>
            <input
              type="text"
              required
              value={trackingReference}
              onChange={(event) =>
                setTrackingReference(event.target.value)
              }
              placeholder="e.g. OP-12345678"
              className="w-full rounded-xl border border-[#E8E1D7] px-4 py-3 text-sm outline-none focus:border-[#F07000]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#171717]">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={trackingPhone}
              onChange={(event) =>
                setTrackingPhone(event.target.value)
              }
              placeholder="Enter your checkout phone number"
              className="w-full rounded-xl border border-[#E8E1D7] px-4 py-3 text-sm outline-none focus:border-[#F07000]"
            />
          </div>

          {trackingError && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {trackingError}
            </p>
          )}

          <button type="submit" className="btn-primary w-full">
            Find My Order →
          </button>

        </form>
      ) : (
        <div className="space-y-5">

          <div className="rounded-2xl bg-[#F5F0E7] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500">Order Reference</p>
                <p className="mt-1 font-bold text-[#171717]">
                  {trackingResult.reference}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-gray-500">Order Total</p>
                <p className="mt-1 text-lg font-extrabold text-[#C52E1B]">
                  {formatPrice(trackingResult.total)}
                </p>
              </div>
            </div>

            <div className="mt-3 border-t border-[#D9D2C8] pt-3">
              <p className="text-xs text-gray-500">Customer</p>
              <p className="mt-1 text-sm font-bold text-[#171717]">
                {trackingResult.name}
              </p>
            </div>
          </div>

{(trackingResult.status === "Pending" ||
  trackingResult.status === "Preparing") &&
  trackingResult.estimatedReadyAt && (
    <div className="rounded-xl border border-[#FFE2C4] bg-[#FFF8F0] px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#171717]">
            Estimated Preparation Time
          </p>
          <p className="mt-1 text-xl font-extrabold text-[#F07000]">
            {trackingResult.estimatedPrepTime} minutes
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-gray-500">Estimated ready time</p>
          <p className="mt-1 text-sm font-bold text-[#171717]">
            {new Date(
              trackingResult.estimatedReadyAt
            ).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>

      <p className="mt-2 text-[11px] text-gray-500">
        Preparation time is an estimate and may vary.
      </p>
    </div>
  )}

         <div className="rounded-xl border border-[#E8E1D7] px-4 py-3">
  <div className="flex items-center justify-between gap-3">
    <p className="text-xs font-semibold text-gray-500">
      CURRENT ORDER STATUS
    </p>

    <p className="text-sm font-extrabold text-[#F07000]">
      {trackingResult.status}
    </p>
  </div>

  <p className="mt-1 text-xs text-gray-500">
    {trackingResult.status === "Pending"
      ? "Your order has been received."
      : trackingResult.status === "Preparing"
      ? "Our kitchen is preparing your order."
      : trackingResult.status === "Ready"
      ? "Your order is ready!"
      : trackingResult.status === "Completed"
      ? "Your order has been completed. Thank you!"
      : "This order has been cancelled."}
  </p>
</div>
          
          {trackingResult.status === "Pending" && (
            <button
              type="button"
              onClick={() => {
                const confirmed = window.confirm(
                  "Are you sure you want to cancel this order? This action cannot be undone."
                );

                if (confirmed) {
                  updateOrderStatus(
                    trackingResult.reference,
                    "Cancelled"
                  );
                }
              }}
              className="mt-4 w-full rounded-xl border border-red-500 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-500 hover:text-white"
            >
              Cancel Order
            </button>
          )}
                    
          <div className="rounded-2xl border border-[#E8E1D7] p-4">
            <h3 className="mb-3 font-bold text-[#171717]">
              Order Activity Timeline
            </h3>

            {(trackingResult.activities ?? []).length > 1 && (
  <button
    type="button"
    onClick={() =>
      setShowFullTimeline((previous) => !previous)
    }
    className="mb-4 text-sm font-semibold text-[#F07000] transition hover:text-[#C52E1B]"
  >
    {showFullTimeline
      ? "Show Less ↑"
      : `View Full Activity History (${trackingResult.activities.length}) ↓`}
  </button>
)}

            {(trackingResult.activities ?? []).length === 0 ? (
              <p className="text-sm text-gray-500">
                No activity history is available for this order.
              </p>
            ) : (
              <div className="space-y-3">
                {[...(trackingResult.activities ?? [])]
  .slice(showFullTimeline ? 0 : -1)
  .map(
                  (activity, index) => (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3"
                    >
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-3 rounded-full bg-[#F07000]" />

                        {index !==
                          (trackingResult.activities ?? []).length - 1 && (
                          <div className="mt-1 h-6 w-px bg-[#E8E1D7]" />
                        )}
                      </div>

                      <div className="flex-1">
                        <p className="text-sm font-bold text-[#171717]">
                          {activity.status}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                          {activity.message}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {new Date(
                            activity.createdAt
                          ).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setTrackingResult(null);
              setTrackingError("");
              setShowFullTimeline(false);
            }}
            className="w-full rounded-xl border border-[#E8E1D7] px-5 py-3 font-semibold text-[#171717] transition hover:bg-[#F5F0E7]"
          >
            Track Another Order
          </button>

        </div>
      )}

    </div>
  </div>
)}

{confirmedOrder && (
  <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Order confirmation"
      className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl"
    >
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-700">
        ✓
      </div>

      <p className="mt-6 text-xs font-bold tracking-widest text-[#F07000]">
        OPURUICHE
      </p>

      <h2 className="mt-2 text-2xl font-extrabold">
        Order Submitted!
      </h2>

      <p className="mt-3 leading-6 text-[#777]">
        Thank you, {confirmedOrder.name}. Your order details have
        been recorded in this demo session.
      </p>

      <div className="mt-6 rounded-2xl bg-[#F5F0E7] p-5 text-left">
        <div>
          <p className="text-sm text-[#777]">
            Your Order Reference
          </p>

          <p className="mt-2 text-xl font-extrabold tracking-wide text-[#F07000]">
            {confirmedOrder.reference}
          </p>

          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  confirmedOrder.reference
                );
                setReferenceCopied(true);
              } catch {
                window.alert(
                  "Unable to copy reference. Please copy it manually."
                );
              }
            }}
            className="mt-3 rounded-lg border border-[#F07000] px-4 py-2 text-sm font-semibold text-[#F07000] transition hover:bg-[#F07000] hover:text-white"
          >
            {referenceCopied ? "✓ Copied!" : "Copy Order Reference"}
          </button>

          <p className="mt-2 text-xs leading-5 text-[#777]">
            Please save this reference and the phone number you used
            when placing your order. You will need both to track
            your order later.
          </p>
        </div>

        <div className="mt-4 flex justify-between">
          <span className="text-sm text-[#777]">Order Type</span>
          <span className="font-bold">
            {confirmedOrder.type === "dine-in" ? "Dine-in" : "Takeaway"}
          </span>
        </div>

        <div className="mt-4 flex justify-between">
          <span className="text-sm text-[#777]">Total</span>
          <span className="font-extrabold text-[#C52E1B]">
            {formatPrice(confirmedOrder.total)}
          </span>
        </div>
      </div>

      <button
        onClick={() => setConfirmedOrder(null)}
        className="btn-primary mt-7 w-full"
      >
        Continue Exploring
        <span>→</span>
      </button>
    </div>
  </div>
)}


    </main>
  );
}
