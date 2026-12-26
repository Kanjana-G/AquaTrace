const dotenv = require("dotenv");
dotenv.config();

const app = require("./index");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing. Add it to your .env file.");
    process.exit(1);
  }

  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing. Add it to your .env file.");
    process.exit(1);
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`AquaTrace server running at http://localhost:${PORT}`);
  });
};

startServer();
