import app from "./app.js";
import { initDB, pool } from "./config/db.js";
import { env } from "./config/env.js";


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

// JWT_SECRET=6b6f26337c51a895ff6bbbef390314f871021b7bbfbcd613072800d180e708e8