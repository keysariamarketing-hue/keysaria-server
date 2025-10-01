require('dotenv').config(); // Load environment variables from .env

const isDevelopment = process.env.NODE_ENV === "development";

const allowedOrigins = [
  // keysaria
  "https://www.keysaria.com/",
  "http://www.keysaria.com/",
  "https://www.keysaria.com",
  "http://www.keysaria.com",
  "https://keysaria.com/",
  "http://keysaria.com/",
  "https://keysaria.com",
  "http://keysaria.com",

  // admin portal
  "https://www.portal.keysaria.com/",
  "https://www.portal.keysaria.com",
  "http://www.portal.keysaria.com/",
  "http://www.portal.keysaria.com",
  "https://portal.keysaria.com/",
  "https://portal.keysaria.com",
  "http://portal.keysaria.com/",
  "http://portal.keysaria.com",

  // shiprocket
  "https://apiv2.shiprocket.in",
  "http://apiv2.shiprocket.in",
  "https://apiv2.shiprocket.in/",
  "http://apiv2.shiprocket.in/",

  // vercel local domain
  "https://kesariya-client.vercel.app/",
  "https://kesariya-client.vercel.app",
];

// Add localhost URLs only in development mode
if (isDevelopment) {
  allowedOrigins.push(
    "http://localhost:3500",
    "http://localhost:3500/",
    "http://localhost:5173",
    "http://localhost:5173/",
    "http://localhost:5174",
    "http://localhost:5174/",
    "http://localhost:3000/",
    "http://localhost:3000"
  );
}

module.exports = allowedOrigins;

