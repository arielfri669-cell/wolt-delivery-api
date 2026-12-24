const Joi = require("joi")

// מגדיר את הנתונים המותרים בעת יצירת קטגוריה חדשה
const categorySchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .required(),

  description: Joi.string()
    .min(10)
    .max(200)
    .required(),

  image: Joi.string()
    .uri()
    .allow(null, "")
    .optional(),

  isActive: Joi.boolean()
    .optional(),

  tags: Joi.array()
    .items(
      Joi.string()
        .min(2)
        .max(30),
    )
    .unique()
    .default([]),

  nestedCategories: Joi.array()
    .items(
      Joi.string()
        .hex()
        .length(24),
    )
    .unique()
    .default([]),

  popularBusinesses: Joi.array()
    .items(
      Joi.string()
        .hex()
        .length(24),
    )
    .unique()
    .default([]),
})

// מגדיר את השדות שמותר לשנות בעת עדכון קטגוריה
const updateCategorySchema =
  Joi.object({
    name: Joi.string()
      .min(2)
      .max(50)
      .optional(),

    description: Joi.string()
      .min(10)
      .max(200)
      .optional(),

    image: Joi.string()
      .uri()
      .allow(null, "")
      .optional(),

    // השבתת קטגוריה מתבצעת רק דרך הפעולה הייעודית
    isActive: Joi.forbidden(),

    tags: Joi.array()
      .items(
        Joi.string()
          .min(2)
          .max(30),
      )
      .unique()
      .optional(),

    nestedCategories: Joi.array()
      .items(
        Joi.string()
          .hex()
          .length(24),
      )
      .unique()
      .optional(),

    popularBusinesses: Joi.array()
      .items(
        Joi.string()
          .hex()
          .length(24),
      )
      .unique()
      .optional(),
  }).min(1)

// בודק את נתוני יצירת הקטגוריה ומוסיף ערכי ברירת מחדל
const validateCategory = (
  categoryData,
) => {
  const { error, value } =
    categorySchema.validate(
      categoryData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(
    categoryData,
    value,
  )

  return null
}

// בודק את השדות שמותר לשנות בעדכון קטגוריה
const validateUpdateCategory = (
  categoryData,
) => {
  const { error, value } =
    updateCategorySchema.validate(
      categoryData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(
    categoryData,
    value,
  )

  return null
}

module.exports = {
  validateCategory,
  validateUpdateCategory,
}