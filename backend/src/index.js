const express = require("express");
const { ServerConfig } = require("./config");
const { OptionsData, TokensRepo } = require("./repository");
const apiRoutes = require("./routes");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const cron = require("node-cron");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors());

// Connect to MongoDB
const MONGO_URI = ServerConfig.MONGODB_URI;
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

cron.schedule("* 9-15 * * 1-5", async () => {
  try {
    const token = await TokensRepo.getTokens();
    if (!token || !token.accessToken) {
      return; // Silently skip if no token is available
    }
    await OptionsData.savePeriodicData();
  } catch (error) {
    // Silently skip on "No tokens found" error, log others
    if (error.message !== "Token Repo: No tokens found") {
      console.log("Cron job error:", error.message);
    }
  }
});
// (async () => await TokensRepo.updateAccessToken())();
// (async () => await OptionsData.savePeriodicData())();

cron.schedule(
  `0 */${ServerConfig.ACCESS_TOKEN_EXPIRE_TIME} * * *`,
  async () => {
    try {
      const token = await TokensRepo.getTokens();
      if (!token || !token.accessToken) {
        return; // Silently skip if no token is available
      }
      await TokensRepo.updateAccessToken();
      console.log("Access token updated successfully");
    } catch (error) {
      if (error.message !== "Token Repo: No tokens found") {
        console.log("Error updating access token:", error.message);
      }
    }
  }
);

// (async () => await OptionsData.savePeriodicData())();

app.use("/api", apiRoutes);

app.listen(ServerConfig.PORT, () => {
  console.log(`Server is listening on port ${ServerConfig.PORT}`);
});
