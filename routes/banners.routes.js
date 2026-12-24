const router = require("express").Router()

const {
  createNewBanner,
  getCurrentBanners,
  getCurrentSingleBanner,
  getBannersForAdmin,
  getSingleBannerForAdmin,
  updateExistingBanner,
  removeBanner,
} = require(
  "../controllers/banners.controller",
)

const {
  authMiddleware,
  checkAdmin,
} = require(
  "../middlewares/auth.middleware",
)

const validateObjectId = require(
  "../middlewares/validateObjectId.middleware",
)

// מחזירה לציבור את כל הבאנרים הפעילים בזמן הנוכחי
router.get(
  "/list",
  getCurrentBanners,
)

// מחזירה לציבור באנר יחיד רק אם הוא פעיל בזמן הנוכחי
router.get(
  "/single/:id",
  validateObjectId,
  getCurrentSingleBanner,
)

// יוצרת באנר חדש ומאפשרת את הפעולה למנהל בלבד
router.post(
  "/create",
  authMiddleware,
  checkAdmin,
  createNewBanner,
)

// מחזירה למנהל את כל הבאנרים לפי המסננים
router.get(
  "/admin/list",
  authMiddleware,
  checkAdmin,
  getBannersForAdmin,
)

// מחזירה למנהל באנר יחיד גם אם הוא מושבת או עתידי
router.get(
  "/admin/single/:id",
  authMiddleware,
  checkAdmin,
  validateObjectId,
  getSingleBannerForAdmin,
)

// מעדכנת באנר ומאפשרת את הפעולה למנהל בלבד
router.put(
  "/update/:id",
  authMiddleware,
  checkAdmin,
  validateObjectId,
  updateExistingBanner,
)

// משביתה באנר ומאפשרת את הפעולה למנהל בלבד
router.delete(
  "/delete/:id",
  authMiddleware,
  checkAdmin,
  validateObjectId,
  removeBanner,
)

module.exports = router