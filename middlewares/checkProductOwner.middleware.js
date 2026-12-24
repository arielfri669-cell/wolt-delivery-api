const Product = require("../models/product.model")
const Business = require("../models/business.model")

// בודקת שהמשתמש המחובר הוא בעל העסק שנשלח בעת יצירת מוצר או מנהל מערכת
const checkProductCreateOwnerOrAdmin = async (
  req,
  res,
  next,
) => {
  try {
    const isAdmin = req.user.role === "admin"

    if (isAdmin) {
      return next()
    }

    const business = await Business.findById(
      req.body.businessId,
    ).select("ownerId")

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      })
    }

    const loggedInUserId =
      req.user.userId.toString()

    const businessOwnerId =
      business.ownerId.toString()

    if (loggedInUserId !== businessOwnerId) {
      return res.status(403).json({
        success: false,
        message:
          "You can only create products for your own business",
      })
    }

    req.business = business

    next()
  } catch (error) {
    next(error)
  }
}

// בודקת שהמשתמש המחובר הוא בעל העסק שאליו שייך המוצר או מנהל מערכת
const checkProductOwnerOrAdmin = async (
  req,
  res,
  next,
) => {
  try {
    const product = await Product.findById(
      req.params.id,
    ).select("businessId")

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    const business = await Business.findById(
      product.businessId,
    ).select("ownerId")

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      })
    }

    const loggedInUserId =
      req.user.userId.toString()

    const businessOwnerId =
      business.ownerId.toString()

    const isAdmin =
      req.user.role === "admin"

    const isBusinessOwner =
      loggedInUserId === businessOwnerId

    if (!isAdmin && !isBusinessOwner) {
      return res.status(403).json({
        success: false,
        message:
          "Only the business owner or an admin can perform this action",
      })
    }

    req.product = product
    req.business = business

    next()
  } catch (error) {
    next(error)
  }
}

module.exports = {
  checkProductCreateOwnerOrAdmin,
  checkProductOwnerOrAdmin,
}