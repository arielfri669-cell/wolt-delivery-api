const mongoose = require("mongoose")

// מגדיר מוצר אחד שנשמר בתוך ההזמנה
const orderProductSchema = new mongoose.Schema(
  {
    // מקשר את הפריט למוצר שנבחר
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // שומר את כמות היחידות שהוזמנה מהמוצר
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },

    // שומר את המחיר של המוצר בזמן יצירת ההזמנה
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // שומר את האפשרויות שנבחרו עבור המוצר
    selectedOptions: [
      {
        optionId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },
      },
    ],

    // שומר את התוספות שנבחרו עבור המוצר
    selectedAdditions: [
      {
        optionId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
        },
      },
    ],
  },
  {
    _id: true,
  },
)

// מגדיר את פרטי ההזמנה, המחירים, הכתובת, המשתמש והעסקים
const orderSchema = new mongoose.Schema(
  {
    // שומר את המוצרים שנכללו בהזמנה
    products: {
      type: [orderProductSchema],
      required: true,
    },

    // מקשר את ההזמנה למשתמש שביצע אותה
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // מקשר את ההזמנה לכתובת המשלוח
    addressId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Address",
      required: true,
    },

    // שומר את מזהי העסקים שמהם הוזמנו המוצרים
    businessIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Business",
        required: true,
      },
    ],

    // שומר את מזהה הקטגוריה הקשורה להזמנה
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "preparing",
        "on-the-way",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },

    // שומר את סכום הטיפ שנוסף להזמנה
    tip: {
      type: Number,
      min: 0,
      default: 0,
    },

    // שומר את סכום ההנחה שניתן להזמנה
    discount: {
      type: Number,
      min: 0,
      default: 0,
    },

    // שומר את המחיר הכולל של ההזמנה
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // שומר את התאריך שבו העסק קיבל את ההזמנה
    acceptedAt: {
      type: Date,
      default: null,
    },

    // שומר את התאריך שבו ההזמנה יצאה למשלוח
    takenAt: {
      type: Date,
      default: null,
    },

    // שומר את התאריך שבו ההזמנה הושלמה
    finishedAt: {
      type: Date,
      default: null,
    },

    rating: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Order", orderSchema)