const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require(
  "../services/categories.service",
)

const {
  validateCategory,
  validateUpdateCategory,
} = require(
  "../validators/category.validator",
)

// מחזירה שגיאה מסודרת לפי סוג השגיאה שהתקבל מה־Service
const handleCategoryError = (
  error,
  res,
) => {
  if (error.code === 11000) {
    return res.status(400).json({
      success: false,
      message:
        "Category name already exists",
    })
  }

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

// יוצרת קטגוריה חדשה לאחר בדיקת תקינות הנתונים
const createNewCategory = async (
  req,
  res,
) => {
  try {
    const error =
      validateCategory(req.body)

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const category =
      await createCategory(req.body)

    res.status(201).json({
      success: true,
      message:
        "Category created successfully",
      data: category,
    })
  } catch (error) {
    return handleCategoryError(
      error,
      res,
    )
  }
}

// מחזירה למשתמשים רק קטגוריות פעילות בהתאם למסננים
const getAllCategories = async (
  req,
  res,
) => {
  try {
    const categories =
      await getCategories(
        req.query,
        false,
      )

    res.status(200).json({
      success: true,
      data: categories,
    })
  } catch (error) {
    return handleCategoryError(
      error,
      res,
    )
  }
}

// מחזירה למנהל קטגוריות פעילות או מושבתות בהתאם למסננים
const getAllCategoriesForAdmin =
  async (req, res) => {
    try {
      const categories =
        await getCategories(
          req.query,
          true,
        )

      res.status(200).json({
        success: true,
        data: categories,
      })
    } catch (error) {
      return handleCategoryError(
        error,
        res,
      )
    }
  }

// מחזירה קטגוריה פעילה יחידה לפי המזהה שלה
const getSingleCategory = async (
  req,
  res,
) => {
  try {
    const category =
      await getCategoryById(
        req.params.id,
        false,
      )

    if (!category) {
      return res.status(404).json({
        success: false,
        message:
          "Category not found",
      })
    }

    res.status(200).json({
      success: true,
      data: category,
    })
  } catch (error) {
    return handleCategoryError(
      error,
      res,
    )
  }
}

// מעדכנת קטגוריה לאחר בדיקת תקינות השדות והקשרים שנשלחו
const updateExistingCategory = async (
  req,
  res,
) => {
  try {
    const error =
      validateUpdateCategory(
        req.body,
      )

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const category =
      await updateCategory(
        req.params.id,
        req.body,
      )

    if (!category) {
      return res.status(404).json({
        success: false,
        message:
          "Category not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "Category updated successfully",
      data: category,
    })
  } catch (error) {
    return handleCategoryError(
      error,
      res,
    )
  }
}

// משביתה קטגוריה לאחר בדיקה שאין מידע פעיל התלוי בה
const removeCategory = async (
  req,
  res,
) => {
  try {
    const category =
      await deleteCategory(
        req.params.id,
      )

    if (!category) {
      return res.status(404).json({
        success: false,
        message:
          "Category not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "Category deactivated successfully",
      data: category,
    })
  } catch (error) {
    return handleCategoryError(
      error,
      res,
    )
  }
}

module.exports = {
  createNewCategory,
  getAllCategories,
  getAllCategoriesForAdmin,
  getSingleCategory,
  updateExistingCategory,
  removeCategory,
}