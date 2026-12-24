const {
  getCartByUserId,
  addItemToCart,
  updateCartItemQuantity,
  removeItemFromCart,
} = require(
  "../services/cart.service",
)

const {
  validateAddCartItem,
  validateUpdateCartItemQuantity,
} = require(
  "../validators/cart.validator",
)

// מחזירה שגיאה מסודרת לפי קוד הסטטוס שהוגדר בשכבת ה־Service
const handleCartError = (
  error,
  res,
) => {
  if (error.statusCode) {
    return res
      .status(error.statusCode)
      .json({
        success: false,
        message: error.message,
      })
  }

  return res.status(500).json({
    success: false,
    message: error.message,
  })
}

// מחזירה את סל הקניות של המשתמש המחובר
const getMyCart = async (
  req,
  res,
) => {
  try {
    const cart =
      await getCartByUserId(
        req.user.userId,
      )

    res.status(200).json({
      success: true,
      data: cart,
    })
  } catch (error) {
    return handleCartError(
      error,
      res,
    )
  }
}

// מוסיפה מוצר לסל הקניות של המשתמש המחובר
const addNewItemToCart = async (
  req,
  res,
) => {
  try {
    const error =
      validateAddCartItem(
        req.body,
      )

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const cart =
      await addItemToCart(
        req.user.userId,
        req.body,
      )

    res.status(201).json({
      success: true,
      message:
        "Item added to cart successfully",
      data: cart,
    })
  } catch (error) {
    return handleCartError(
      error,
      res,
    )
  }
}

// מעדכנת את הכמות של פריט בסל המשתמש המחובר
const updateExistingCartItemQuantity =
  async (req, res) => {
    try {
      const error =
        validateUpdateCartItemQuantity(
          req.body,
        )

      if (error) {
        return res.status(400).json({
          success: false,
          message: error,
        })
      }

      const cart =
        await updateCartItemQuantity(
          req.user.userId,
          req.params.cartItemId,
          req.body.quantity,
        )

      res.status(200).json({
        success: true,
        message:
          "Cart item quantity updated successfully",
        data: cart,
      })
    } catch (error) {
      return handleCartError(
        error,
        res,
      )
    }
  }

// מסירה פריט מסל הקניות של המשתמש המחובר
const removeExistingCartItem =
  async (req, res) => {
    try {
      const cart =
        await removeItemFromCart(
          req.user.userId,
          req.params.cartItemId,
        )

      res.status(200).json({
        success: true,
        message:
          "Item removed from cart successfully",
        data: cart,
      })
    } catch (error) {
      return handleCartError(
        error,
        res,
      )
    }
  }

module.exports = {
  getMyCart,
  addNewItemToCart,
  updateExistingCartItemQuantity,
  removeExistingCartItem,
}