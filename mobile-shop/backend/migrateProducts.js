
require("dotenv").config();
const mongoose = require("mongoose");

async function migrateProducts() {
  let localDB;
  let atlasDB;

  try {
    // Connect to local MongoDB
    localDB = await mongoose
      .createConnection("mongodb://127.0.0.1:27017/mobilehub")
      .asPromise();

    console.log("Local MongoDB connected");

    // Connect to MongoDB Atlas
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI missing in .env file");
    }

    atlasDB = await mongoose
      .createConnection(process.env.MONGO_URI)
      .asPromise();

    console.log("MongoDB Atlas connected");

    const localProducts = await localDB.db
      .collection("products")
      .find({})
      .toArray();

    console.log("Local products found:", localProducts.length);

    if (localProducts.length === 0) {
      console.log("No local products to migrate.");
      return;
    }

    // Insert only products whose IDs are not already present
    const operations = localProducts.map((product) => ({
      updateOne: {
        filter: { _id: product._id },
        update: { $setOnInsert: product },
        upsert: true,
      },
    }));

    const result = await atlasDB.db
      .collection("products")
      .bulkWrite(operations);

    const total = await atlasDB.db
      .collection("products")
      .countDocuments();

    console.log("Migration completed!");
    console.log("New products inserted:", result.upsertedCount);
    console.log("Atlas total products:", total);
  } catch (error) {
    console.error("Migration error:", error.message);
  } finally {
    if (localDB) await localDB.close();
    if (atlasDB) await atlasDB.close();
  }
}

migrateProducts();
