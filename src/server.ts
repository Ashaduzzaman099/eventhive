import app from "./app.js";
import { env } from "./config/index.js";
import { initDB, pool } from "./db/env.js";


const main = async () => {
  try {
    await initDB();

    app.listen(env.PORT, () => {
      console.log(`EventHive server running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    await pool.end();
    process.exit(1);
  }
};

main();