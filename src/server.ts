import app from "./app.js";
import { config } from "./config/index.js";
import { initDB, pool } from "./db/index.js";


const main = async () => {
  try {
    await initDB();

    app.listen(config.PORT, () => {
      console.log(`EventHive server running on port ${config.PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    await pool.end();
    process.exit(1);
  }
};

main();