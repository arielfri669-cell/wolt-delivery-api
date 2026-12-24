const router = require("express").Router()

const {
  getMyCart,
  addNewItemToCart,
  updateExistingCartItemQuantity,
  removeExistingCartItem,
} = require(
  "../controllers/cart.controller",
)

const {
  authMiddleware,
  checkUser,
} = require(
  "../middlewares/auth.middleware",
)

const validateObjectId = require(
  "../middlewares/validateObjectId.middleware",
)

// מחזירה את סל הקניות של המשתמש הרגיל המחובר
router.get(
  "/list",
  authMiddleware,
  checkUser,
  getMyCart,
)

// מוסיפה מוצר לסל הקניות של המשתמש הרגיל המחובר
router.post(
  "/add",
  authMiddleware,
  checkUser,
  addNewItemToCart,
)

// מעדכנת את הכמות של פריט מסוים בסל
router.patch(
  "/quantity/:cartItemId",
  authMiddleware,
  checkUser,
  validateObjectId,
  updateExistingCartItemQuantity,
)

// מסירה פריט מסוים מסל הקניות
router.delete(
  "/remove/:cartItemId",
  authMiddleware,
  checkUser,
  validateObjectId,
  removeExistingCartItem,
)

module.exports = router