export const vehicleTypes = [
  "SEDAN",
  "SUV",
  "HATCHBACK",
  "VAN",
  "LUXURY",
  "LUXURY_SEDAN",
  "PICKUP",
  "ELECTRIC",
  "MINI_MPV",
  "ELECTRIC_SUV",
];
export const fuelTypes = ["PETROL", "DIESEL", "HYBRID", "ELECTRIC"];
export const transmissionTypes = ["MANUAL", "AUTOMATIC"];
export const vehicleStatuses = [
  "AVAILABLE",
  "RENTED",
  "UNDER_INSPECTION",
  "UNDER_CLEANING",
  "UNDER_MAINTENANCE",
  "IN_SERVICE",
  "INACTIVE",
];
export const bookingStatuses = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "INSPECTION_PENDING",
  "CLEANING_PENDING",
  "READY_FOR_HANDOVER",
  "ACTIVE",
  "RETURNED",
  "COMPLETED",
  "CANCELLED",
];
export const paymentMethods = ["CASH", "CARD", "BANK_TRANSFER"];
export const paymentStatuses = ["PENDING", "PAID", "FAILED", "REFUNDED"];
export const inspectionTypes = ["PRE_RENTAL", "POST_RETURN"];
export const conditionStatuses = [
  "APPROVED",
  "REQUIRES_CLEANING",
  "NEEDS_SERVICE",
  "DAMAGED",
];
export const cleaningStatuses = ["PENDING", "IN_PROGRESS", "COMPLETED"];
export const maintenanceStatuses = ["PENDING", "IN_PROGRESS", "COMPLETED"];
export const staffRoles = ["FRONT_DESK", "MECHANIC", "CLEANER", "MANAGER", "OWNER", "ADMIN"];

export const dashboardPathByRole = {
  CUSTOMER: "/customer/dashboard",
  FRONT_DESK: "/staff/front-desk",
  MECHANIC: "/staff/mechanic",
  CLEANER: "/staff/cleaner",
  MANAGER: "/manager/dashboard",
  OWNER: "/owner/dashboard",
  ADMIN: "/manager/dashboard",
};
