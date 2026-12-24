const router = require("express").Router()

const {
  createNewBusiness,
  getAllBusinesses,
  getAllBusinessesForAdmin,
  getSingleBusiness,
  getSingleBusinessForAdmin,
  getMyBusinesses,
  updateExistingBusiness,
  removeBusiness,
  reactivateExistingBusiness,
} = require(
  "../controllers/businesses.controller",
)

const {
  authMiddleware,
  checkAdmin,
  checkBusinessOrAdmin,
} = require(
  "../middlewares/auth.middleware",
)

const validateObjectId = require(
  "../middlewares/validateObjectId.middleware",
)

const checkBusinessOwnerOrAdmin =
  require(
    "../middlewares/checkBusinessOwner.middleware",
  )

// יוצרת עסק ומאפשרת את הפעולה למשתמש עסקי או למנהל
router.post(
  "/create",
  authMiddleware,
  checkBusinessOrAdmin,
  createNewBusiness,
)

// מחזירה את כל העסקים הפעילים ופתוחה גם למשתמש שאינו מחובר
router.get(
  "/list",
  getAllBusinesses,
)

// מחזירה למנהל עסקים פעילים או מושבתים לפי המסננים
router.get(
  "/admin/list",
  authMiddleware,
  checkAdmin,
  getAllBusinessesForAdmin,
)

// מחזירה את העסקים השייכים למשתמש העסקי המחובר
router.get(
  "/my",
  authMiddleware,
  checkBusinessOrAdmin,
  getMyBusinesses,
)

// מחזירה למנהל עסק פעיל או מושבת לפי המזהה שלו
router.get(
  "/admin/single/:id",
  authMiddleware,
  checkAdmin,
  validateObjectId,
  getSingleBusinessForAdmin,
)

// מחזירה עסק פעיל יחיד לאחר בדיקת תקינות המזהה
router.get(
  "/single/:id",
  validateObjectId,
  getSingleBusiness,
)

// מעדכנת עסק רק כאשר המשתמש הוא בעל העסק או מנהל
router.put(
  "/update/:id",
  authMiddleware,
  checkBusinessOrAdmin,
  validateObjectId,
  checkBusinessOwnerOrAdmin,
  updateExistingBusiness,
)

// משביתה עסק רק כאשר המשתמש הוא בעל העסק או מנהל
router.delete(
  "/delete/:id",
  authMiddleware,
  checkBusinessOrAdmin,
  validateObjectId,
  checkBusinessOwnerOrAdmin,
  removeBusiness,
)

// מפעילה מחדש עסק ומאפשרת את הפעולה למנהל בלבד
router.patch(
  "/reactivate/:id",
  authMiddleware,
  checkAdmin,
  validateObjectId,
  reactivateExistingBusiness,
)

module.exports = router