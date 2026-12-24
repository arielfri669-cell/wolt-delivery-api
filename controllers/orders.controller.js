const {
  createOrderFromCart,
  getOrdersByUserId,
  getAllOrders,
  getOrderById,
  getOrdersByBusinessOwner,
  isOrderManagedByBusinessOwner,
  updateOrderStatus,
} = require(
  "../services/orders.service",
)

const {
  validateCreateOrder,
  validateUpdateOrderStatus,
} = require(
  "../validators/order.validator",
)

// מחזירה שגיאה מסודרת לפי קוד הסטטוס שהוגדר בשכבת ה־Service
const handleOrderError = (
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

// יוצרת הזמנה מסל הקניות של המשתמש המחובר
const createNewOrder = async (
  req,
  res,
) => {
  try {
    const error =
      validateCreateOrder(req.body)

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const order =
      await createOrderFromCart(
        req.user.userId,
        req.body,
      )

    res.status(201).json({
      success: true,
      message:
        "Order created successfully",
      data: order,
    })
  } catch (error) {
    return handleOrderError(
      error,
      res,
    )
  }
}

// מחזירה את ההזמנות של המשתמש המחובר בלבד
const getMyOrders = async (
  req,
  res,
) => {
  try {
    const orders =
      await getOrdersByUserId(
        req.user.userId,
      )

    res.status(200).json({
      success: true,
      data: orders,
    })
  } catch (error) {
    return handleOrderError(
      error,
      res,
    )
  }
}

// מחזירה הזמנה יחידה רק כאשר היא שייכת למשתמש המחובר
const getMySingleOrder = async (
  req,
  res,
) => {
  try {
    const order =
      await getOrderById(
        req.params.id,
      )

    if (!order) {
      return res.status(404).json({
        success: false,
        message:
          "Order not found",
      })
    }

    const orderUserId =
      order.userId._id.toString()

    const loggedInUserId =
      req.user.userId.toString()

    if (
      orderUserId !==
      loggedInUserId
    ) {
      return res.status(404).json({
        success: false,
        message:
          "Order not found",
      })
    }

    res.status(200).json({
      success: true,
      data: order,
    })
  } catch (error) {
    return handleOrderError(
      error,
      res,
    )
  }
}

// מחזירה למנהל את כל ההזמנות במערכת
const getOrdersForAdmin = async (
  req,
  res,
) => {
  try {
    const orders =
      await getAllOrders()

    res.status(200).json({
      success: true,
      data: orders,
    })
  } catch (error) {
    return handleOrderError(
      error,
      res,
    )
  }
}

// מחזירה למנהל הזמנה יחידה לפי המזהה שלה
const getSingleOrderForAdmin =
  async (req, res) => {
    try {
      const order =
        await getOrderById(
          req.params.id,
        )

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found",
        })
      }

      res.status(200).json({
        success: true,
        data: order,
      })
    } catch (error) {
      return handleOrderError(
        error,
        res,
      )
    }
  }

// מחזירה לבעל העסק הזמנות השייכות לעסקים שלו
const getMyBusinessOrders =
  async (req, res) => {
    try {
      const orders =
        await getOrdersByBusinessOwner(
          req.user.userId,
        )

      res.status(200).json({
        success: true,
        data: orders,
      })
    } catch (error) {
      return handleOrderError(
        error,
        res,
      )
    }
  }

// מחזירה הזמנה רק אם היא קשורה לעסק של המשתמש העסקי
const getMyBusinessSingleOrder =
  async (req, res) => {
    try {
      const isManaged =
        await isOrderManagedByBusinessOwner(
          req.params.id,
          req.user.userId,
        )

      if (!isManaged) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found",
        })
      }

      const order =
        await getOrderById(
          req.params.id,
        )

      res.status(200).json({
        success: true,
        data: order,
      })
    } catch (error) {
      return handleOrderError(
        error,
        res,
      )
    }
  }

// בודקת שלמשתמש העסקי מותר לנהל את ההזמנה
const checkBusinessOrderAccess =
  async (req, res) => {
    if (
      req.user.role === "admin"
    ) {
      return true
    }

    const isManaged =
      await isOrderManagedByBusinessOwner(
        req.params.id,
        req.user.userId,
      )

    if (!isManaged) {
      res.status(404).json({
        success: false,
        message:
          "Order not found",
      })

      return false
    }

    return true
  }

// מעדכנת סטטוס הזמנה עבור בעל עסק מורשה או מנהל
const updateExistingOrderStatus =
  async (req, res) => {
    try {
      const error =
        validateUpdateOrderStatus(
          req.body,
        )

      if (error) {
        return res.status(400).json({
          success: false,
          message: error,
        })
      }

      const hasAccess =
        await checkBusinessOrderAccess(
          req,
          res,
        )

      if (!hasAccess) {
        return
      }

      const order =
        await updateOrderStatus(
          req.params.id,
          req.body.status,
        )

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found",
        })
      }

      res.status(200).json({
        success: true,
        message:
          "Order status updated successfully",
        data: order,
      })
    } catch (error) {
      return handleOrderError(
        error,
        res,
      )
    }
  }

module.exports = {
  createNewOrder,
  getMyOrders,
  getMySingleOrder,
  getOrdersForAdmin,
  getSingleOrderForAdmin,
  getMyBusinessOrders,
  getMyBusinessSingleOrder,
  updateExistingOrderStatus,
}