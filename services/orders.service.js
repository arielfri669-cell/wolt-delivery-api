const Order = require(
  "../models/order.model",
)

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

const {
  getActiveAddressForUser,
} = require(
  "./addresses.service",
)

const {
  clearCart,
} = require("./cart.service")

// יוצרת שגיאה עם קוד HTTP מתאים להעברה אל ה־Controller
const createServiceError = (
  message,
  statusCode,
) => {
  const error = new Error(message)

  error.statusCode = statusCode

  return error
}

// מעגלת מחיר לשתי ספרות אחרי הנקודה
const roundPrice = (price) => {
  return Math.round(
    price * 100,
  ) / 100
}

// מחזירה את מזהי הבחירות שנשמרו בפריט הסל
const getSelectionIds = (
  selections = [],
) => {
  return selections.map(
    (selection) =>
      selection.optionId.toString(),
  )
}

// מחזירה את כל האפשרויות מסוג מסוים במוצר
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

// בודקת שכל הבחירות קיימות בסוג הקבוצה המתאים
const validateSelectedIds = (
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

  const invalidId =
    selectedIds.find(
      (selectedId) =>
        !availableIds.has(
          selectedId,
        ),
    )

  if (invalidId) {
    throw createServiceError(
      `Invalid selected ${selectionType}`,
      400,
    )
  }
}

// בודקת שכל הבחירות שסומנו כחובה עדיין נמצאות בפריט הסל
const validateRequiredSelections = (
  product,
  selectedIds,
) => {
  const selectedIdSet =
    new Set(selectedIds)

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

  const missingRequiredId =
    requiredIds.find(
      (requiredId) =>
        !selectedIdSet.has(
          requiredId,
        ),
    )

  if (missingRequiredId) {
    throw createServiceError(
      "A required product selection is missing",
      400,
    )
  }
}

// בודקת מחדש את אפשרויות המוצר לפני יצירת ההזמנה
const validateOrderSelections = (
  product,
  cartItem,
) => {
  const selectedOptionIds =
    getSelectionIds(
      cartItem.selectedOptions,
    )

  const selectedAdditionIds =
    getSelectionIds(
      cartItem.selectedAdditions,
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
      "The same selection cannot appear more than once",
      400,
    )
  }

  validateSelectedIds(
    selectedOptionIds,
    getOptionsByGroupType(
      product,
      "option",
    ),
    "option",
  )

  validateSelectedIds(
    selectedAdditionIds,
    getOptionsByGroupType(
      product,
      "addition",
    ),
    "addition",
  )

  validateRequiredSelections(
    product,
    allSelectedIds,
  )

  return {
    selectedOptionIds,
    selectedAdditionIds,
  }
}

// מחזירה את מחיר הבחירות שנבחרו מתוך אפשרויות המוצר
const calculateSelectionsPrice = (
  product,
  selectedIds,
) => {
  const selectedIdSet =
    new Set(selectedIds)

  return product.groups.reduce(
    (groupsTotal, group) => {
      const groupTotal =
        group.options.reduce(
          (
            optionsTotal,
            option,
          ) => {
            if (
              selectedIdSet.has(
                option._id.toString(),
              )
            ) {
              return (
                optionsTotal +
                option.price
              )
            }

            return optionsTotal
          },
          0,
        )

      return (
        groupsTotal +
        groupTotal
      )
    },
    0,
  )
}

// בודקת שהמוצר, העסק והקטגוריה זמינים בזמן יצירת ההזמנה
const getValidatedOrderProduct =
  async (productId) => {
    const product =
      await Product.findOne({
        _id: productId,
        isActive: true,
        isAvailable: true,
      })

    if (!product) {
      throw createServiceError(
        "One or more products are unavailable",
        400,
      )
    }

    const business =
      await Business.findOne({
        _id: product.businessId,
        isActive: true,
      }).select("_id categoryId")

    if (!business) {
      throw createServiceError(
        "One or more product businesses are unavailable",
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
        "One or more product categories are unavailable",
        400,
      )
    }

    if (
      business.categoryId.toString() !==
      product.categoryId.toString()
    ) {
      throw createServiceError(
        "Product category does not match its business category",
        400,
      )
    }

    return {
      product,
      business,
      category,
    }
  }

// מחשבת הנחה בצד השרת לפי מנגנוני ההנחה הקיימים
const calculateOrderDiscount = () => {
  // עדיין אין בפרויקט קופונים או כללי מבצע ולכן ההנחה היא 0
  return 0
}

// מכינה את מוצרי ההזמנה, בודקת שהם מאותו עסק ומחשבת את הסכום
const prepareOrderProducts = async (
  shoppingCart,
) => {
  const orderProducts = []
  const businessIds = new Set()
  const categoryIds = new Set()

  let subtotal = 0

  for (const cartItem of shoppingCart) {
    const {
      product,
      business,
      category,
    } =
      await getValidatedOrderProduct(
        cartItem.productId,
      )

    const {
      selectedOptionIds,
      selectedAdditionIds,
    } = validateOrderSelections(
      product,
      cartItem,
    )

    const selectionsPrice =
      calculateSelectionsPrice(
        product,
        [
          ...selectedOptionIds,
          ...selectedAdditionIds,
        ],
      )

    const unitPrice = roundPrice(
      product.price +
      selectionsPrice,
    )

    subtotal +=
      unitPrice *
      cartItem.quantity

    businessIds.add(
      business._id.toString(),
    )

    categoryIds.add(
      category._id.toString(),
    )

    orderProducts.push({
      productId: product._id,
      quantity: cartItem.quantity,
      price: unitPrice,

      selectedOptions:
        cartItem.selectedOptions.map(
          (selection) => ({
            optionId:
              selection.optionId,
          }),
        ),

      selectedAdditions:
        cartItem.selectedAdditions.map(
          (selection) => ({
            optionId:
              selection.optionId,
          }),
        ),
    })
  }

  // מונעת יצירת הזמנה אחת שמכילה מוצרים מכמה עסקים
  if (businessIds.size !== 1) {
    throw createServiceError(
      "All products in one order must belong to the same business",
      400,
    )
  }

  // מוודאת שכל המוצרים בהזמנה שייכים לאותה קטגוריה
  if (categoryIds.size !== 1) {
    throw createServiceError(
      "All products in one order must belong to the same category",
      400,
    )
  }

  return {
    orderProducts,

    businessIds: [
      ...businessIds,
    ],

    categoryId: [
      ...categoryIds,
    ][0],

    subtotal:
      roundPrice(subtotal),
  }
}

// יוצרת הזמנה מסל המשתמש ומחשבת את המחיר בצד השרת
const createOrderFromCart = async (
  userId,
  orderData,
) => {
  const user = await User.findById(
    userId,
  ).select("shoppingCart")

  if (!user) {
    throw createServiceError(
      "User not found",
      404,
    )
  }

  if (
    user.shoppingCart.length === 0
  ) {
    throw createServiceError(
      "Shopping cart is empty",
      400,
    )
  }

  const address =
    await getActiveAddressForUser(
      orderData.addressId,
      userId,
    )

  if (!address) {
    throw createServiceError(
      "Address not found",
      404,
    )
  }

  const {
    orderProducts,
    businessIds,
    categoryId,
    subtotal,
  } = await prepareOrderProducts(
    user.shoppingCart,
  )

  const discount =
    calculateOrderDiscount()

  const totalPrice = roundPrice(
    Math.max(
      subtotal -
      discount +
      orderData.tip,
      0,
    ),
  )

  const order = await Order.create({
    products: orderProducts,
    userId,
    addressId: address._id,
    businessIds,
    categoryId,
    tip: orderData.tip,
    discount,
    totalPrice,
  })

  await clearCart(userId)

  return Order.findById(order._id)
    .populate(
      "products.productId",
      "name image businessId categoryId",
    )
    .populate(
      "addressId",
      "street number buildingNumber entrance zipCode placeType",
    )
    .populate(
      "businessIds",
      "name imageLogo",
    )
}

// מחזירה את כל ההזמנות של המשתמש המחובר בלבד
const getOrdersByUserId = async (
  userId,
) => {
  return Order.find({
    userId,
  })
    .populate(
      "products.productId",
      "name image businessId categoryId",
    )
    .populate(
      "addressId",
      "street number buildingNumber entrance zipCode placeType",
    )
    .populate(
      "businessIds",
      "name imageLogo",
    )
    .sort({
      createdAt: -1,
    })
}

// מחזירה את כל ההזמנות עבור מנהל המערכת
const getAllOrders = async () => {
  return Order.find()
    .populate(
      "userId",
      "name email phone",
    )
    .populate(
      "products.productId",
      "name image businessId categoryId",
    )
    .populate(
      "addressId",
      "street number buildingNumber entrance zipCode placeType",
    )
    .populate(
      "businessIds",
      "name imageLogo ownerId",
    )
    .sort({
      createdAt: -1,
    })
}

// מחזירה הזמנה יחידה לפי המזהה שלה
const getOrderById = async (
  orderId,
) => {
  return Order.findById(orderId)
    .populate(
      "userId",
      "name email phone",
    )
    .populate(
      "products.productId",
      "name image businessId categoryId",
    )
    .populate(
      "addressId",
      "street number buildingNumber entrance zipCode placeType",
    )
    .populate(
      "businessIds",
      "name imageLogo ownerId",
    )
}

// מחזירה הזמנות השייכות לעסקים של בעל העסק המחובר
const getOrdersByBusinessOwner =
  async (ownerId) => {
    const businesses =
      await Business.find({
        ownerId,
      }).select("_id")

    const businessIds =
      businesses.map(
        (business) =>
          business._id,
      )

    return Order.find({
      businessIds: {
        $in: businessIds,
      },
    })
      .populate(
        "userId",
        "name phone",
      )
      .populate(
        "products.productId",
        "name image businessId",
      )
      .populate(
        "addressId",
        "street number buildingNumber entrance zipCode placeType",
      )
      .populate(
        "businessIds",
        "name imageLogo ownerId",
      )
      .sort({
        createdAt: -1,
      })
  }

// בודקת האם ההזמנה כוללת עסק השייך לבעל העסק המחובר
const isOrderManagedByBusinessOwner =
  async (
    orderId,
    ownerId,
  ) => {
    const businesses =
      await Business.find({
        ownerId,
      }).select("_id")

    const businessIds =
      businesses.map(
        (business) =>
          business._id,
      )

    return Order.exists({
      _id: orderId,
      businessIds: {
        $in: businessIds,
      },
    })
  }

// בודקת האם מעבר הסטטוס המבוקש מותר
const validateStatusTransition = (
  currentStatus,
  nextStatus,
) => {
  const allowedTransitions = {
    pending: [
      "accepted",
      "cancelled",
    ],
    accepted: [
      "preparing",
      "cancelled",
    ],
    preparing: [
      "on-the-way",
      "cancelled",
    ],
    "on-the-way": [
      "completed",
    ],
    completed: [],
    cancelled: [],
  }

  const isAllowed =
    allowedTransitions[
      currentStatus
    ].includes(nextStatus)

  if (!isAllowed) {
    throw createServiceError(
      `Cannot change order status from ${currentStatus} to ${nextStatus}`,
      400,
    )
  }
}

// מעדכנת סטטוס ושומרת את התאריך המתאים לשלב ההזמנה
const updateOrderStatus = async (
  orderId,
  nextStatus,
) => {
  const order =
    await Order.findById(orderId)

  if (!order) {
    return null
  }

  validateStatusTransition(
    order.status,
    nextStatus,
  )

  order.status = nextStatus

  if (nextStatus === "accepted") {
    order.acceptedAt =
      new Date()
  }

  if (
    nextStatus === "on-the-way"
  ) {
    order.takenAt =
      new Date()
  }

  if (
    nextStatus === "completed"
  ) {
    order.finishedAt =
      new Date()
  }

  await order.save()

  return getOrderById(order._id)
}

module.exports = {
  createOrderFromCart,
  getOrdersByUserId,
  getAllOrders,
  getOrderById,
  getOrdersByBusinessOwner,
  isOrderManagedByBusinessOwner,
  updateOrderStatus,
}