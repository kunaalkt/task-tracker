import app from "./src/app.js";
import connectDB from "./src/config/database.js";
import config from "./src/config/config.js";

connectDB();
app.listen(config.SERVER_PORT, () =>
  console.log("Server running on port 3000"),
);
