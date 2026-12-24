require("dotenv").config()

const express = require("express")
const helmet = require("helmet")
const cors = require("cors")

const connectDB = require("./config/db")

const {
  apiLimiter,
} = require(
  "./middlewares/rateLimit.middleware",
)

const usersRoutes = require(
  "./routes/users.routes",
)

const categoriesRoutes = require(
  "./routes/categories.routes",
)

const businessesRoutes = require(
  "./routes/businesses.routes",
)

const productsRoutes = require(
  "./routes/products.routes",
)

const addressesRoutes = require(
  "./routes/addresses.routes",
)

const cartRoutes = require(
  "./routes/cart.routes",
)

const ordersRoutes = require(
  "./routes/orders.routes",
)

const bannersRoutes = require(
  "./routes/banners.routes",
)

const app = express()

// מאפשר לאפליקציית ה־Frontend לשלוח בקשות אל השרת
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
    ],
    allowedHeaders: [
      "Content-Type",
      "x-api-key",
    ],
  }),
)

// מוסיף כותרות אבטחה לתשובות השרת
app.use(helmet())

// מגביל את כמות הבקשות הכללית אל השרת
app.use(apiLimiter)

// מאפשר לשרת לקרוא מידע שנשלח בפורמט JSON
app.use(express.json())

// מחבר את נתיבי המשתמשים לכתובת שמתחילה ב־users
app.use("/users", usersRoutes)

// מחבר את נתיבי הקטגוריות לכתובת שמתחילה ב־categories
app.use(
  "/categories",
  categoriesRoutes,
)

// מחבר את נתיבי העסקים לכתובת שמתחילה ב־businesses
app.use(
  "/businesses",
  businessesRoutes,
)

// מחבר את נתיבי המוצרים לכתובת שמתחילה ב־products
app.use(
  "/products",
  productsRoutes,
)

// מחבר את נתיבי הכתובות לכתובת שמתחילה ב־addresses
app.use(
  "/addresses",
  addressesRoutes,
)

// מחבר את נתיבי סל הקניות לכתובת שמתחילה ב־cart
app.use("/cart", cartRoutes)

// מחבר את נתיבי ההזמנות לכתובת שמתחילה ב־orders
app.use("/orders", ordersRoutes)

// מחבר את נתיבי הבאנרים לכתובת שמתחילה ב־banners
app.use(
  "/banners",
  bannersRoutes,
)

// בודק שהשרת פעיל ומחזיר הודעת הצלחה
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message:
      "Server Running with MongoDB",
  })
})

// מחזיר שגיאת 404 כאשר לא נמצא נתיב מתאים
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  })
})

// מטפל בשגיאות שמתרחשות בעת העלאת קבצים
app.use(
  (error, req, res, next) => {
    if (
      error.name ===
      "MulterError"
    ) {
      return res.status(400).json({
        success: false,
        message:
          error.code ===
          "LIMIT_FILE_SIZE"
            ? "Image must be smaller than 5MB"
            : error.message,
      })
    }

    if (
      error.message ===
      "Only image files are allowed"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    next(error)
  },
)

// מטפל בשגיאות שלא טופלו בקבצים האחרים
app.use(
  (error, req, res, next) => {
    console.error(error)

    res.status(
      error.statusCode || 500,
    ).json({
      success: false,
      message:
        error.message ||
        "Internal server error",
    })
  },
)

const PORT =
  process.env.PORT || 8000

// מתחבר למסד הנתונים ורק לאחר מכן מפעיל את השרת
const startServer = async () => {
  try {
    await connectDB()

    app.listen(PORT, () => {
      console.log(
        `Server running on port http://localhost:${PORT}`,
      )
    })
  } catch (error) {
    console.error(
      "Server failed to start:",
      error.message,
    )

    process.exit(1)
  }
}

startServer()