const mongoose = require("mongoose")

// מגדיר את מבנה הקטגוריה, תתי־הקטגוריות, התגיות והעסקים הפופולריים שלה
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // שומר את מזהי העסקים הפופולריים ששייכים לקטגוריה
    popularBusinesses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Business",
      },
    ],

    // שומר את מזהי תתי־הקטגוריות ומונע מקטגוריה להפנות לעצמה
    nestedCategories: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Category",
        },
      ],

      // בודק שמזהה הקטגוריה הנוכחית אינו מופיע ברשימת תתי־הקטגוריות
      validate: {
        validator: function (categoryIds) {
          return !categoryIds.some(
            (categoryId) =>
              categoryId.toString() === this._id.toString()
          )
        },
        message: "Category cannot be a subcategory of itself",
      },

      default: [],
    },

    // שומר את התגיות המשויכות לקטגוריה
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Category", categorySchema)