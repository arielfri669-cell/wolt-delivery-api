const mongoose = require("mongoose")

// מגדיר אפשרות או תוספת שניתן לבחור עבור מוצר
const productOptionSchema =
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
        trim: true,
      },

      required: {
        type: Boolean,
        default: false,
      },

      price: {
        type: Number,
        min: 0,
        default: 0,
      },
    },
    {
      _id: true,
    },
  )

// מגדיר קבוצה של אפשרויות או תוספות השייכות למוצר
const productGroupSchema =
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
        trim: true,
      },

      description: {
        type: String,
        required: true,
        trim: true,
      },

      // קובע האם הקבוצה מכילה אפשרויות או תוספות
      groupType: {
        type: String,
        enum: [
          "option",
          "addition",
        ],
        required: true,
      },

      // שומר את האפשרויות או התוספות ומונע שמות כפולים בקבוצה
      options: {
        type: [
          productOptionSchema,
        ],
        default: [],

        validate: {
          // בודק שכל שם מופיע פעם אחת בלבד בתוך הקבוצה
          validator: function (
            options,
          ) {
            const optionNames =
              options.map(
                (option) =>
                  option.name
                    .trim()
                    .toLowerCase(),
              )

            const uniqueOptionNames =
              new Set(
                optionNames,
              )

            return (
              optionNames.length ===
              uniqueOptionNames.size
            )
          },

          message:
            "Option names must be unique within the same group",
        },
      },
    },
    {
      _id: true,
    },
  )

// מגדיר את פרטי המוצר ואת הקשרים שלו לעסק ולקטגוריה
const productSchema =
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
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

      price: {
        type: Number,
        required: true,
        min: 0,
      },

      // מקשר את המוצר לעסק שמוכר אותו
      businessId: {
        type:
          mongoose.Schema.Types
            .ObjectId,
        ref: "Business",
        required: true,
      },

      // מקשר את המוצר לקטגוריה שאליה הוא שייך
      categoryId: {
        type:
          mongoose.Schema.Types
            .ObjectId,
        ref: "Category",
        required: true,
      },

      // שומר קבוצות נפרדות של אפשרויות ותוספות
      groups: {
        type: [
          productGroupSchema,
        ],
        default: [],
      },

      // שומר את המשתמשים שרכשו את המוצר
      usersBought: [
        {
          type:
            mongoose.Schema.Types
              .ObjectId,
          ref: "User",
        },
      ],

      isPopular: {
        type: Boolean,
        default: false,
      },

      // שומר את המשתמשים שסימנו את המוצר כמועדף
      likedByUsers: [
        {
          type:
            mongoose.Schema.Types
              .ObjectId,
          ref: "User",
        },
      ],

      // מאפשר להשבית את המוצר בלי למחוק אותו
      isActive: {
        type: Boolean,
        default: true,
      },

      // קובע האם ניתן להזמין את המוצר כרגע
      isAvailable: {
        type: Boolean,
        default: true,
      },
    },
    {
      timestamps: true,
    },
  )

module.exports = mongoose.model(
  "Product",
  productSchema,
)