const router = require("express").Router()

const {
  createNewOrder,
  getMyOrders,
  getMySingleOrder,
  getOrdersForAdmin,
  getSingleOrderForAdmin,
  getMyBusinessOrders,
  getMyBusinessSingleOrder,
  updateExistingOrderStatus,
} = require(
  "../controllers/orders.controller",
)

const {
  authMiddleware,
  checkUser,
  checkAdmin,
  checkBusinessOrAdmin,
} = require(
  "../middlewares/auth.middleware",
)

const validateObjectId = require(
  "../middlewares/validateObjectId.middleware",
)

// יוצרת הזמנה מסל הקניות של משתמש רגיל
router.post(
  "/create",
  authMiddleware,
  checkUser,
  createNewOrder,
)

// מחזירה את כל ההזמנות של המשתמש המחובר
router.get(
  "/my/list",
  authMiddleware,
  checkUser,
  getMyOrders,
)

// מחזירה הזמנה יחידה רק אם היא שייכת למשתמש המחובר
router.get(
  "/my/single/:id",
  authMiddleware,
  checkUser,
  validateObjectId,
  getMySingleOrder,
)

// מחזירה לבעל עסק הזמנות הקשורות לעסקים שלו
router.get(
  "/business/list",
  authMiddleware,
  checkBusinessOrAdmin,
  getMyBusinessOrders,
)

// מחזירה לבעל עסק הזמנה יחידה הקשורה לעסק שלו
router.get(
  "/business/single/:id",
  authMiddleware,
  checkBusinessOrAdmin,
  validateObjectId,
  getMyBusinessSingleOrder,
)

// מחזירה למנהל את כל ההזמנות במערכת
router.get(
  "/admin/list",
  authMiddleware,
  checkAdmin,
  getOrdersForAdmin,
)

// מחזירה למנהל הזמנה יחידה לפי המזהה שלה
router.get(
  "/admin/single/:id",
  authMiddleware,
  checkAdmin,
  validateObjectId,
  getSingleOrderForAdmin,
)

// מעדכנת סטטוס הזמנה עבור בעל עסק מורשה או מנהל
router.patch(
  "/status/:id",
  authMiddleware,
  checkBusinessOrAdmin,
  validateObjectId,
  updateExistingOrderStatus,
)

module.exports = router