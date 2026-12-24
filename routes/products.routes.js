const router = require("express").Router()

const {
  createNewProduct,
  getAllProducts,
  getSingleProduct,
  updateExistingProduct,
  removeProduct,
} = require(
  "../controllers/products.controller",
)

const {
  authMiddleware,
  checkBusinessOrAdmin,
} = require(
  "../middlewares/auth.middleware",
)

const {
  checkProductCreateOwnerOrAdmin,
  checkProductOwnerOrAdmin,
} = require(
  "../middlewares/checkProductOwner.middleware",
)

const validateObjectId = require(
  "../middlewares/validateObjectId.middleware",
)

// יוצרת מוצר ומאפשרת את הפעולה לבעל העסק המתאים או למנהל
router.post(
  "/create",
  authMiddleware,
  checkBusinessOrAdmin,
  checkProductCreateOwnerOrAdmin,
  createNewProduct,
)

// מחזירה את כל המוצרים ופתוחה גם למשתמש שאינו מחובר
router.get(
  "/list",
  getAllProducts,
)

// מחזירה מוצר יחיד לאחר בדיקת תקינות המזהה
router.get(
  "/single/:id",
  validateObjectId,
  getSingleProduct,
)

// מעדכנת מוצר רק כאשר המשתמש הוא בעל העסק שאליו המוצר שייך או מנהל
router.put(
  "/update/:id",
  authMiddleware,
  checkBusinessOrAdmin,
  validateObjectId,
  checkProductOwnerOrAdmin,
  updateExistingProduct,
)

// מוחקת מוצר רק כאשר המשתמש הוא בעל העסק שאליו המוצר שייך או מנהל
router.delete(
  "/delete/:id",
  authMiddleware,
  checkBusinessOrAdmin,
  validateObjectId,
  checkProductOwnerOrAdmin,
  removeProduct,
)

module.exports = router