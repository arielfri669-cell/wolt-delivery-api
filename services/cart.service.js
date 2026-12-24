const User = require(
  "../models/user.model",
)

const Product = require(
  "../models/product.model",
)

const Business = require(
  "../models/business.model",
)

const Category = require(
  "../models/category.model",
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

// מחזירה משתמש קיים לצורך פעולות על סל הקניות
const getCartUser = async (
  userId,
) => {
  const user = await User.findById(
    userId,
  )

  if (!user) {
    throw createServiceError(
      "User not found",
      404,
    )
  }

  return user
}

// מחזירה מוצר זמין לאחר בדיקת העסק והקטגוריה שלו
const getAvailableCartProduct =
  async (productId) => {
    const product =
      await Product.findOne({
        _id: productId,
        isActive: true,
        isAvailable: true,
      })

    if (!product) {
      throw createServiceError(
        "Product not found or unavailable",
        404,
      )
    }

    const business =
      await Business.findOne({
        _id: product.businessId,
        isActive: true,
      }).select("_id")

    if (!business) {
      throw createServiceError(
        "Product business is unavailable",
        400,
      )
    }

    const category =
      await Category.findOne({
        _id: product.categoryId,
        isActive: true,
      }).select("_id")

    if (!category) {
      throw createServiceError(
        "Product category is unavailable",
        400,
      )
    }

    return product
  }

// מחזירה את כל מזהי הבחירות מתוך מערך שנשלח
const getSelectionIds = (
  selections = [],
) => {
  return selections.map(
    (selection) =>
      selection.optionId.toString(),
  )
}

// מחזירה את כל האפשרויות השייכות לסוג קבוצה מסוים
const getOptionsByGroupType = (
  product,
  groupType,
) => {
  return product.groups
    .filter(
      (group) =>
        group.groupType === groupType,
    )
    .flatMap(
      (group) => group.options,
    )
}

// בודקת שכל הבחירות שנשלחו קיימות בסוג הקבוצה המתאים
const validateSelectionType = (
  selectedIds,
  availableOptions,
  selectionType,
) => {
  const availableIds = new Set(
    availableOptions.map(
      (option) =>
        option._id.toString(),
    ),
  )

  const invalidSelection =
    selectedIds.find(
      (selectedId) =>
        !availableIds.has(selectedId),
    )

  if (invalidSelection) {
    throw createServiceError(
      `Invalid selected ${selectionType}`,
      400,
    )
  }
}

// בודקת שכל הבחירות שסומנו כחובה נשלחו בבקשה
const validateRequiredSelections = (
  product,
  selectedIds,
) => {
  const requiredIds =
    product.groups.flatMap(
      (group) =>
        group.options
          .filter(
            (option) =>
              option.required,
          )
          .map(
            (option) =>
              option._id.toString(),
          ),
    )

  const selectedIdSet =
    new Set(selectedIds)

  const missingRequiredSelection =
    requiredIds.find(
      (requiredId) =>
        !selectedIdSet.has(
          requiredId,
        ),
    )

  if (missingRequiredSelection) {
    throw createServiceError(
      "A required product selection is missing",
      400,
    )
  }
}

// בודקת שהאפשרויות והתוספות קיימות ושייכות לסוג הנכון
const validateCartSelections = (
  product,
  cartItemData,
) => {
  const selectedOptionIds =
    getSelectionIds(
      cartItemData.selectedOptions,
    )

  const selectedAdditionIds =
    getSelectionIds(
      cartItemData.selectedAdditions,
    )

  const allSelectedIds = [
    ...selectedOptionIds,
    ...selectedAdditionIds,
  ]

  const uniqueSelectedIds =
    new Set(allSelectedIds)

  if (
    uniqueSelectedIds.size !==
    allSelectedIds.length
  ) {
    throw createServiceError(
      "The same selection cannot be added more than once",
      400,
    )
  }

  const availableOptions =
    getOptionsByGroupType(
      product,
      "option",
    )

  const availableAdditions =
    getOptionsByGroupType(
      product,
      "addition",
    )

  validateSelectionType(
    selectedOptionIds,
    availableOptions,
    "option",
  )

  validateSelectionType(
    selectedAdditionIds,
    availableAdditions,
    "addition",
  )

  validateRequiredSelections(
    product,
    allSelectedIds,
  )
}

// מחזירה את סל הקניות של המשתמש עם פרטי המוצרים
const getCartByUserId = async (
  userId,
) => {
  const user = await User.findById(
    userId,
  )
    .select("shoppingCart")
    .populate(
      "shoppingCart.productId",
      "name description image price businessId categoryId groups isActive isAvailable",
    )

  if (!user) {
    throw createServiceError(
      "User not found",
      404,
    )
  }

  return user.shoppingCart
}

// מוסיפה מוצר לסל לאחר בדיקת המוצר והבחירות
const addItemToCart = async (
  userId,
  cartItemData,
) => {
  const user = await getCartUser(
    userId,
  )

  const product =
    await getAvailableCartProduct(
      cartItemData.productId,
    )

  validateCartSelections(
    product,
    cartItemData,
  )

  user.shoppingCart.push({
    productId:
      cartItemData.productId,

    quantity:
      cartItemData.quantity,

    selectedOptions:
      cartItemData.selectedOptions,

    selectedAdditions:
      cartItemData.selectedAdditions,
  })

  await user.save()

  await user.populate(
    "shoppingCart.productId",
    "name description image price businessId categoryId groups isActive isAvailable",
  )

  return user.shoppingCart
}

// מעדכנת את הכמות של פריט מסוים בסל המשתמש
const updateCartItemQuantity =
  async (
    userId,
    cartItemId,
    quantity,
  ) => {
    const user = await getCartUser(
      userId,
    )

    const cartItem =
      user.shoppingCart.id(
        cartItemId,
      )

    if (!cartItem) {
      throw createServiceError(
        "Cart item not found",
        404,
      )
    }

    cartItem.quantity = quantity

    await user.save()

    await user.populate(
      "shoppingCart.productId",
      "name description image price businessId categoryId groups isActive isAvailable",
    )

    return user.shoppingCart
  }

// מסירה פריט מסוים מסל הקניות של המשתמש
const removeItemFromCart = async (
  userId,
  cartItemId,
) => {
  const user = await getCartUser(
    userId,
  )

  const cartItem =
    user.shoppingCart.id(
      cartItemId,
    )

  if (!cartItem) {
    throw createServiceError(
      "Cart item not found",
      404,
    )
  }

  user.shoppingCart.pull(
    cartItemId,
  )

  await user.save()

  await user.populate(
    "shoppingCart.productId",
    "name description image price businessId categoryId groups isActive isAvailable",
  )

  return user.shoppingCart
}

// מרוקנת את סל הקניות של המשתמש לאחר יצירת הזמנה מוצלחת
const clearCart = async (
  userId,
) => {
  const user = await getCartUser(
    userId,
  )

  user.shoppingCart = []

  await user.save()

  return user.shoppingCart
}

module.exports = {
  getCartByUserId,
  addItemToCart,
  updateCartItemQuantity,
  removeItemFromCart,
  clearCart,
}