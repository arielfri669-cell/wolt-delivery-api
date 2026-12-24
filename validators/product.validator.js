const Joi = require("joi")

// מגדיר אפשרות או תוספת אחת בתוך קבוצת מוצר
const productOptionSchema =
  Joi.object({
    name: Joi.string()
      .min(2)
      .max(100)
      .required(),

    required: Joi.boolean()
      .optional(),

    price: Joi.number()
      .min(0)
      .optional(),
  })

// מגדיר קבוצה של אפשרויות או תוספות השייכות למוצר
const productGroupSchema =
  Joi.object({
    name: Joi.string()
      .min(2)
      .max(100)
      .required(),

    description: Joi.string()
      .min(2)
      .max(300)
      .required(),

    // קובע האם הקבוצה מכילה אפשרויות או תוספות
    groupType: Joi.string()
      .valid(
        "option",
        "addition",
      )
      .required(),

    options: Joi.array()
      .items(productOptionSchema)
      .unique("name")
      .default([]),
  })

// מגדיר את מבנה הנתונים המותר בעת יצירת מוצר חדש
const productSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(100)
    .required(),

  description: Joi.string()
    .min(10)
    .max(500)
    .required(),

  image: Joi.string()
    .uri()
    .allow(null, "")
    .optional(),

  price: Joi.number()
    .min(0)
    .required(),

  businessId: Joi.string()
    .hex()
    .length(24)
    .required(),

  categoryId: Joi.string()
    .hex()
    .length(24)
    .required(),

  groups: Joi.array()
    .items(productGroupSchema)
    .unique("name")
    .default([]),

  // רשימת הרוכשים מתעדכנת דרך תהליך ההזמנה
  usersBought: Joi.forbidden(),

  // קובע האם המוצר מוצג כמוצר פופולרי
  isPopular: Joi.boolean()
    .optional(),

  // רשימת המועדפים מתעדכנת דרך פעולה נפרדת
  likedByUsers: Joi.forbidden(),

  isActive: Joi.boolean()
    .optional(),

  isAvailable: Joi.boolean()
    .optional(),
})

// מגדיר את השדות שמותר לשנות בעת עדכון מוצר קיים
const updateProductSchema =
  Joi.object({
    name: Joi.string()
      .min(2)
      .max(100)
      .optional(),

    description: Joi.string()
      .min(10)
      .max(500)
      .optional(),

    image: Joi.string()
      .uri()
      .allow(null, "")
      .optional(),

    price: Joi.number()
      .min(0)
      .optional(),

    // מונע העברת מוצר לעסק אחר דרך עדכון רגיל
    businessId: Joi.forbidden(),

    categoryId: Joi.string()
      .hex()
      .length(24)
      .optional(),

    groups: Joi.array()
      .items(productGroupSchema)
      .unique("name")
      .optional(),

    // רשימת הרוכשים מתעדכנת דרך תהליך ההזמנה
    usersBought: Joi.forbidden(),

    isPopular: Joi.boolean()
      .optional(),

    // רשימת המועדפים מתעדכנת דרך פעולה נפרדת
    likedByUsers: Joi.forbidden(),

    isActive: Joi.boolean()
      .optional(),

    isAvailable: Joi.boolean()
      .optional(),
  }).min(1)

// בודק את נתוני יצירת המוצר ומוסיף ערכי ברירת מחדל
const validateProduct = (
  productData,
) => {
  const { error, value } =
    productSchema.validate(
      productData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(
    productData,
    value,
  )

  return null
}

// בודק את נתוני עדכון המוצר והשדות המותרים לשינוי
const validateUpdateProduct = (
  productData,
) => {
  const { error, value } =
    updateProductSchema.validate(
      productData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(
    productData,
    value,
  )

  return null
}

module.exports = {
  validateProduct,
  validateUpdateProduct,
}