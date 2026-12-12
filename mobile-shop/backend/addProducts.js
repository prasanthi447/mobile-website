
const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");

const products = [
  {
    name: "Samsung S25",
    brand: "Samsung",
    price: 74999,
    originalPrice: 79999,
    image: "https://placehold.co/400x400?text=Samsung+S25",
    description: "Samsung Galaxy S25 Smartphone",
    storage: ["128GB", "256GB"],
    colors: ["Black", "Blue"],
    rating: 4.7,
    stock: 20,
  },
  {
    name: "iPhone 16",
    brand: "Apple",
    price: 69999,
    originalPrice: 79999,
    image: "https://placehold.co/400x400?text=iPhone+16",
    description: "Apple iPhone 16 Smartphone",
    storage: ["128GB", "256GB"],
    colors: ["Black", "White"],
    rating: 4.8,
    stock: 15,
  },
  {
    name: "OnePlus 13",
    brand: "OnePlus",
    price: 64999,
    originalPrice: 69999,
    image: "https://placehold.co/400x400?text=OnePlus+13",
    description: "OnePlus 13 Smartphone",
    storage: ["256GB", "512GB"],
    colors: ["Black", "Green"],
    rating: 4.6,
    stock: 18,
  },
];

async function addProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log("Products Added Successfully!");

  } catch (error) {
    console.log(error.message);
  } finally {
    await mongoose.connection.close();
  }
}

addProducts();
