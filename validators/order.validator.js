const Joi = require("joi")

// מגדיר את הנתונים שהלקוח רשאי לשלוח בעת יצירת הזמנה
const createOrderSchema =
  Joi.object({
    addressId: Joi.string()
      .hex()
      .length(24)
      .required(),

    // מאפשר למשתמש לבחור טיפ אך מונע ערך שלילי
    tip: Joi.number()
      .min(0)
      .default(0),

    // המוצרים נלקחים מסל הקניות ולא מתקבלים מהלקוח
    products: Joi.forbidden(),

    // מזהה המשתמש נלקח מתוך ה־JWT
    userId: Joi.forbidden(),

    // מזהי העסקים נקבעים לפי המוצרים
    businessIds: Joi.forbidden(),

    // הקטגוריה נקבעת לפי המוצרים
    categoryId: Joi.forbidden(),

    // סטטוס ההזמנה נקבע בשרת
    status: Joi.forbidden(),

    // ההנחה מחושבת בשרת
    discount: Joi.forbidden(),

    // המחיר הכולל מחושב בשרת
    totalPrice: Joi.forbidden(),

    acceptedAt: Joi.forbidden(),
    takenAt: Joi.forbidden(),
    finishedAt: Joi.forbidden(),
    rating: Joi.forbidden(),
  })

// מגדיר את הסטטוסים שמותר לשלוח בעדכון הזמנה
const updateOrderStatusSchema =
  Joi.object({
    status: Joi.string()
      .valid(
        "accepted",
        "preparing",
        "on-the-way",
        "completed",
        "cancelled",
      )
      .required(),
  })

// בודק את נתוני יצירת ההזמנה ומוסיף ערכי ברירת מחדל
const validateCreateOrder = (
  orderData,
) => {
  const { error, value } =
    createOrderSchema.validate(
      orderData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(
    orderData,
    value,
  )

  return null
}

// בודק שנשלח סטטוס הזמנה חוקי בלבד
const validateUpdateOrderStatus =
  (statusData) => {
    const { error, value } =
      updateOrderStatusSchema.validate(
        statusData,
      )

    if (error) {
      return error.details[0].message
    }

    Object.assign(
      statusData,
      value,
    )

    return null
  }

module.exports = {
  validateCreateOrder,
  validateUpdateOrderStatus,
}