const Joi = require("joi")

// מגדיר אפשרות או תוספת אחת שנבחרה עבור מוצר בסל
const cartSelectionSchema =
  Joi.object({
    optionId: Joi.string()
      .hex()
      .length(24)
      .required(),
  })

// מגדיר את הנתונים המותרים בהוספת מוצר לסל הקניות
const addCartItemSchema =
  Joi.object({
    productId: Joi.string()
      .hex()
      .length(24)
      .required(),

    quantity: Joi.number()
      .integer()
      .min(1)
      .default(1),

    selectedOptions: Joi.array()
      .items(cartSelectionSchema)
      .unique("optionId")
      .default([]),

    selectedAdditions: Joi.array()
      .items(cartSelectionSchema)
      .unique("optionId")
      .default([]),
  })

// מגדיר את הנתונים המותרים בעדכון כמות של פריט בסל
const updateCartItemQuantitySchema =
  Joi.object({
    quantity: Joi.number()
      .integer()
      .min(1)
      .required(),
  })

// בודק את נתוני המוצר שנשלחו להוספה לסל
const validateAddCartItem = (
  cartItemData,
) => {
  const { error, value } =
    addCartItemSchema.validate(
      cartItemData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(
    cartItemData,
    value,
  )

  return null
}

// בודק את הכמות שנשלחה לעדכון פריט קיים בסל
const validateUpdateCartItemQuantity =
  (quantityData) => {
    const { error, value } =
      updateCartItemQuantitySchema.validate(
        quantityData,
      )

    if (error) {
      return error.details[0].message
    }

    Object.assign(
      quantityData,
      value,
    )

    return null
  }

module.exports = {
  validateAddCartItem,
  validateUpdateCartItemQuantity,
}