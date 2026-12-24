const mongoose = require("mongoose")

// מגדיר אפשרות או תוספת שהמשתמש בחר עבור מוצר בסל הקניות
const cartSelectionSchema = new mongoose.Schema(
  {
    // שומר את המזהה של האפשרות או התוספת שנבחרה
    optionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
  },
  {
    _id: false,
  },
)

// מגדיר את מבנה המוצר שנשמר בסל הקניות של המשתמש
const cartItemSchema = new mongoose.Schema(
  {
    // מקשר את הפריט בסל למוצר שנבחר
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // שומר את כמות היחידות שנבחרה מהמוצר
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },

    // שומר את האפשרויות שהמשתמש בחר עבור המוצר
    selectedOptions: [cartSelectionSchema],

    // שומר את התוספות שהמשתמש בחר עבור המוצר
    selectedAdditions: [cartSelectionSchema],
  },
  {
    _id: true,
  },
)

// מגדיר את פרטי המשתמש, התפקיד וסל הקניות שלו
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    birthday: {
      type: Date,
      required: true,
    },

    age: {
      type: Number,
      required: true,
      min: 0,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    language: {
  type: String,
  default: "he",
  trim: true,
},

    role: {
      type: String,
      enum: ["user", "admin", "business"],
      default: "user",
    },

    profileImage: {
      type: String,
      default: null,
    },

    profileImagePublicId: {
      type: String,
      default: null,
    },

    // שומר את המוצרים, הכמויות והבחירות של המשתמש בסל הקניות
    shoppingCart: [cartItemSchema],
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("User", userSchema)