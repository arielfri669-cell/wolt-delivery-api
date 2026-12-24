const router = require("express").Router()

const {
  createNewAddress,
  getMyAddresses,
  getSingleAddress,
  updateExistingAddress,
  removeAddress,
} = require(
  "../controllers/addresses.controller",
)

const {
  authMiddleware,
} = require("../middlewares/auth.middleware")

const validateObjectId = require(
  "../middlewares/validateObjectId.middleware",
)

// יוצרת כתובת חדשה עבור המשתמש המחובר
router.post(
  "/create",
  authMiddleware,
  createNewAddress,
)

// מחזירה את כל הכתובות הפעילות של המשתמש המחובר
router.get(
  "/list",
  authMiddleware,
  getMyAddresses,
)

// מחזירה כתובת יחידה לאחר בדיקת המזהה והבעלות עליה
router.get(
  "/single/:id",
  authMiddleware,
  validateObjectId,
  getSingleAddress,
)

// מעדכנת כתובת לאחר בדיקת המזהה והבעלות עליה
router.put(
  "/update/:id",
  authMiddleware,
  validateObjectId,
  updateExistingAddress,
)

// משביתה כתובת במקום למחוק אותה לצמיתות
router.delete(
  "/delete/:id",
  authMiddleware,
  validateObjectId,
  removeAddress,
)

module.exports = router