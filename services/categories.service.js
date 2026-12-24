const Category = require(
  "../models/category.model",
)

const Business = require(
  "../models/business.model",
)

const Product = require(
  "../models/product.model",
)

// יוצרת שגיאה עם קוד HTTP מתאים להעברה אל ה־Controller
const createServiceError = (
  message,
  statusCode,
) => {
  const error = new Error(message)

  error.statusCode = statusCode

  return error
}

// בודקת שכל תתי־הקטגוריות קיימות, פעילות ואינן הקטגוריה עצמה
const validateNestedCategories = async (
  categoryId,
  nestedCategoryIds = [],
) => {
  if (nestedCategoryIds.length === 0) {
    return
  }

  const containsCurrentCategory =
    nestedCategoryIds.some(
      (nestedCategoryId) =>
        nestedCategoryId.toString() ===
        categoryId.toString(),
    )

  if (containsCurrentCategory) {
    throw createServiceError(
      "Category cannot be a subcategory of itself",
      400,
    )
  }

  const nestedCategories =
    await Category.find({
      _id: {
        $in: nestedCategoryIds,
      },
      isActive: true,
    }).select("_id")

  if (
    nestedCategories.length !==
    nestedCategoryIds.length
  ) {
    throw createServiceError(
      "One or more nested categories do not exist or are inactive",
      400,
    )
  }
}

// בודקת שכל העסקים הפופולריים קיימים, פעילים ושייכים לקטגוריה
const validatePopularBusinesses = async (
  categoryId,
  businessIds = [],
) => {
  if (businessIds.length === 0) {
    return
  }

  const businesses = await Business.find({
    _id: {
      $in: businessIds,
    },
    categoryId,
    isActive: true,
  }).select("_id")

  if (
    businesses.length !==
    businessIds.length
  ) {
    throw createServiceError(
      "One or more popular businesses do not exist, are inactive, or belong to another category",
      400,
    )
  }
}

// מחזירה קטגוריות לפי מסננים ומסתירה קטגוריות לא פעילות ממשתמש רגיל
const getCategories = async (
  query,
  includeInactive = false,
) => {
  const filter = {}

  if (query.name) {
    filter.name = {
      $regex: query.name,
      $options: "i",
    }
  }

  if (query.tag) {
    filter.tags = query.tag
  }

  // מאפשרת סינון לפי סטטוס רק למנהל ומחזירה פעילות בלבד לאחרים
  if (
    includeInactive &&
    query.isActive !== undefined
  ) {
    filter.isActive =
      query.isActive === "true"
  } else if (!includeInactive) {
    filter.isActive = true
  }

  return Category.find(filter)
    .populate(
      "nestedCategories",
      "name description image isActive",
    )
    .populate(
      "popularBusinesses",
      "name description imageLogo rating isActive",
    )
    .sort({
      createdAt: -1,
    })
}

// מחזירה קטגוריה אחת לפי המזהה שלה
const getCategoryById = async (
  id,
  includeInactive = false,
) => {
  const filter = {
    _id: id,
  }

  if (!includeInactive) {
    filter.isActive = true
  }

  return Category.findOne(filter)
    .populate(
      "nestedCategories",
      "name description image isActive",
    )
    .populate(
      "popularBusinesses",
      "name description imageLogo rating isActive",
    )
}

// יוצרת קטגוריה לאחר בדיקת תתי־הקטגוריות והעסקים הפופולריים
const createCategory = async (
  categoryData,
) => {
  const category =
    new Category(categoryData)

  await validateNestedCategories(
    category._id,
    categoryData.nestedCategories,
  )

  await validatePopularBusinesses(
    category._id,
    categoryData.popularBusinesses,
  )

  return category.save()
}

// מעדכנת קטגוריה לאחר בדיקת הקשרים שנשלחו
const updateCategory = async (
  id,
  categoryData,
) => {
  const category =
    await Category.findById(id)

  if (!category) {
    return null
  }

  if (categoryData.nestedCategories) {
    await validateNestedCategories(
      category._id,
      categoryData.nestedCategories,
    )
  }

  if (categoryData.popularBusinesses) {
    await validatePopularBusinesses(
      category._id,
      categoryData.popularBusinesses,
    )
  }

  return Category.findByIdAndUpdate(
    id,
    categoryData,
    {
      new: true,
      runValidators: true,
    },
  )
    .populate(
      "nestedCategories",
      "name description image isActive",
    )
    .populate(
      "popularBusinesses",
      "name description imageLogo rating isActive",
    )
}

// בודקת שאין מידע פעיל התלוי בקטגוריה לפני השבתתה
const validateCategoryDeactivation =
  async (category) => {
    const activeBusiness =
      await Business.exists({
        categoryId: category._id,
        isActive: true,
      })

    if (activeBusiness) {
      throw createServiceError(
        "Cannot deactivate a category with active businesses",
        409,
      )
    }

    const activeProduct =
      await Product.exists({
        categoryId: category._id,
        isActive: true,
      })

    if (activeProduct) {
      throw createServiceError(
        "Cannot deactivate a category with active products",
        409,
      )
    }

    const activeNestedCategory =
      await Category.exists({
        _id: {
          $in:
            category.nestedCategories,
        },
        isActive: true,
      })

    if (activeNestedCategory) {
      throw createServiceError(
        "Cannot deactivate a category with active nested categories",
        409,
      )
    }
  }

// משביתה קטגוריה במקום למחוק אותה לאחר בדיקת הקשרים הפעילים
const deleteCategory = async (id) => {
  const category =
    await Category.findById(id)

  if (!category) {
    return null
  }

  await validateCategoryDeactivation(
    category,
  )

  category.isActive = false

  return category.save()
}

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
}