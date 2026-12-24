const router = require("express").Router()

const {
  createNewCategory,
  getAllCategories,
  getAllCategoriesForAdmin,
  getSingleCategory,
  updateExistingCategory,
  removeCategory,
} = require(
  "../controllers/categories.controller",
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

// יוצרת קטגוריה חדשה ומאפשרת את הפעולה למנהל בלבד
router.post(
  "/create",
  authMiddleware,
  checkAdmin,
  createNewCategory,
)

// מחזירה את כל הקטגוריות הפעילות ופתוחה גם למשתמש שאינו מחובר
router.get(
  "/list",
  getAllCategories,
)

// מחזירה למנהל קטגוריות פעילות או מושבתות לפי המסנן שנשלח
router.get(
  "/admin/list",
  authMiddleware,
  checkAdmin,
  getAllCategoriesForAdmin,
)

// מחזירה קטגוריה פעילה יחידה לאחר בדיקת תקינות המזהה
router.get(
  "/single/:id",
  validateObjectId,
  getSingleCategory,
)

// מעדכנת קטגוריה ומאפשרת את הפעולה למנהל בלבד
router.put(
  "/update/:id",
  authMiddleware,
  checkAdmin,
  validateObjectId,
  updateExistingCategory,
)

// משביתה קטגוריה ומאפשרת את הפעולה למנהל בלבד
router.delete(
  "/delete/:id",
  authMiddleware,
  checkAdmin,
  validateObjectId,
  removeCategory,
)

module.exports = router