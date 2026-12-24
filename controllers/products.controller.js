const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../services/products.service")

const {
  validateProduct,
  validateUpdateProduct,
} = require("../validators/product.validator")

// מחזירה שגיאה מסודרת לפי קוד הסטטוס שהוגדר בשכבת ה־Service
const handleProductError = (error, res) => {
  if (error.code === 11000) {
    return res.status(400).json({
      success: false,
      message: "Product already exists",
    })
  }

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    })
  }

  return res.status(500).json({
    success: false,
    message: error.message,
  })
}

// יוצרת מוצר חדש לאחר בדיקת תקינות הנתונים והקשרים שלו
const createNewProduct = async (req, res) => {
  try {
    const error = validateProduct(req.body)

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const product = await createProduct(
      req.body,
    )

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    })
  } catch (error) {
    return handleProductError(error, res)
  }
}

// מחזירה את כל המוצרים בהתאם למסנני החיפוש שנשלחו
const getAllProducts = async (req, res) => {
  try {
    const products = await getProducts(
      req.query,
    )

    res.status(200).json({
      success: true,
      data: products,
    })
  } catch (error) {
    return handleProductError(error, res)
  }
}

// מחזירה מוצר יחיד לפי המזהה שלו
const getSingleProduct = async (req, res) => {
  try {
    const product = await getProductById(
      req.params.id,
    )

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    res.status(200).json({
      success: true,
      data: product,
    })
  } catch (error) {
    return handleProductError(error, res)
  }
}

// מעדכנת מוצר לאחר בדיקת תקינות השדות שנשלחו
const updateExistingProduct = async (
  req,
  res,
) => {
  try {
    const error = validateUpdateProduct(
      req.body,
    )

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const product = await updateProduct(
      req.params.id,
      req.body,
    )

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    })
  } catch (error) {
    return handleProductError(error, res)
  }
}

// מוחקת מוצר לפי המזהה שלו
const removeProduct = async (req, res) => {
  try {
    const product = await deleteProduct(
      req.params.id,
    )

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: product,
    })
  } catch (error) {
    return handleProductError(error, res)
  }
}

module.exports = {
  createNewProduct,
  getAllProducts,
  getSingleProduct,
  updateExistingProduct,
  removeProduct,
}