const Product = require("../models/product.model")
const Business = require("../models/business.model")
const Category = require("../models/category.model")

// בודקת שהעסק קיים ופעיל לפני יצירה או עדכון של מוצר
const validateProductBusiness = async (
  businessId,
) => {
  const business = await Business.findById(
    businessId,
  ).select(
    "name ownerId categoryId isActive",
  )

  if (!business) {
    const error = new Error(
      "Business not found",
    )

    error.statusCode = 404

    throw error
  }

  if (!business.isActive) {
    const error = new Error(
      "Cannot assign a product to an inactive business",
    )

    error.statusCode = 400

    throw error
  }

  return business
}

// בודקת שהקטגוריה קיימת ופעילה לפני יצירה או עדכון של מוצר
const validateProductCategory = async (
  categoryId,
) => {
  const category = await Category.findById(
    categoryId,
  ).select("name isActive")

  if (!category) {
    const error = new Error(
      "Category not found",
    )

    error.statusCode = 404

    throw error
  }

  if (!category.isActive) {
    const error = new Error(
      "Cannot assign a product to an inactive category",
    )

    error.statusCode = 400

    throw error
  }

  return category
}

// בודקת שהמוצר והעסק משויכים לאותה קטגוריה
const validateBusinessCategoryMatch = (
  business,
  categoryId,
) => {
  const businessCategoryId =
    business.categoryId.toString()

  const productCategoryId =
    categoryId.toString()

  if (
    businessCategoryId !==
    productCategoryId
  ) {
    const error = new Error(
      "Product category must match the business category",
    )

    error.statusCode = 400

    throw error
  }
}

// מחזירה את כל המוצרים לפי מסנני החיפוש שנשלחו
const getProducts = async (query) => {
  const filter = {}

  if (query.name) {
    filter.name = {
      $regex: query.name,
      $options: "i",
    }
  }

  if (query.businessId) {
    filter.businessId = query.businessId
  }

  if (query.categoryId) {
    filter.categoryId = query.categoryId
  }

  if (query.isPopular !== undefined) {
    filter.isPopular =
      query.isPopular === "true"
  }

  if (query.isActive !== undefined) {
    filter.isActive =
      query.isActive === "true"
  }

  if (query.isAvailable !== undefined) {
    filter.isAvailable =
      query.isAvailable === "true"
  }

  return Product.find(filter)
    .populate(
      "businessId",
      "name imageLogo rating isActive",
    )
    .populate(
      "categoryId",
      "name description image isActive",
    )
    .sort({ createdAt: -1 })
}

// מחזירה מוצר יחיד לפי המזהה שלו
const getProductById = async (id) => {
  return Product.findById(id)
    .populate(
      "businessId",
      "name imageLogo rating isActive",
    )
    .populate(
      "categoryId",
      "name description image isActive",
    )
}

// יוצרת מוצר לאחר בדיקת העסק, הקטגוריה וההתאמה ביניהם
const createProduct = async (
  productData,
) => {
  const business =
    await validateProductBusiness(
      productData.businessId,
    )

  await validateProductCategory(
    productData.categoryId,
  )

  validateBusinessCategoryMatch(
    business,
    productData.categoryId,
  )

  return Product.create(productData)
}

// מעדכנת רק את השדות שמותר לשנות במוצר
const updateProduct = async (
  id,
  productData,
) => {
  const existingProduct =
    await Product.findById(id)

  if (!existingProduct) {
    return null
  }

  if (productData.categoryId) {
    const business =
      await validateProductBusiness(
        existingProduct.businessId,
      )

    await validateProductCategory(
      productData.categoryId,
    )

    validateBusinessCategoryMatch(
      business,
      productData.categoryId,
    )
  }

  const allowedUpdates = {
    name: productData.name,
    description: productData.description,
    image: productData.image,
    price: productData.price,
    categoryId: productData.categoryId,
    groups: productData.groups,
    isPopular: productData.isPopular,
    isActive: productData.isActive,
    isAvailable: productData.isAvailable,
  }

  // מסירה מהעדכון שדות שלא נשלחו בבקשה
  Object.keys(allowedUpdates).forEach(
    (field) => {
      if (
        allowedUpdates[field] ===
        undefined
      ) {
        delete allowedUpdates[field]
      }
    },
  )

  return Product.findByIdAndUpdate(
    id,
    allowedUpdates,
    {
      new: true,
      runValidators: true,
    },
  )
    .populate(
      "businessId",
      "name imageLogo rating isActive",
    )
    .populate(
      "categoryId",
      "name description image isActive",
    )
}

// מוחקת מוצר לפי המזהה שלו
const deleteProduct = async (id) => {
  return Product.findByIdAndDelete(id)
}

// מחזירה את כל המוצרים השייכים לעסק מסוים
const getProductsByBusinessId = async (
  businessId,
) => {
  return Product.find({
    businessId,
  })
    .populate(
      "categoryId",
      "name description image isActive",
    )
    .sort({ createdAt: -1 })
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByBusinessId,
}