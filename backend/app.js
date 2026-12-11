// Load the private values from the .env file (MONGODB_URI and JWT_SECRET)
require("dotenv").config({ quiet: true });

const express = require("express");
const mongoose = require("mongoose");
const app = express();
const port = 4500;


// Stop early with a clear message if the .env file is missing a value
if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    console.log("Missing MONGODB_URI or JWT_SECRET. Create a .env file based on .env.example.");
    process.exit(1);
}


// Import Routes
const userRoutes = require("./routes/userRoutes.js");
const courseRoutes = require("./routes/courseRoutes.js");


// Middlewares
app.use(express.json());
app.use(express.urlencoded({extended: true}));


// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI);
let db = mongoose.connection;
db.on("error", () => console.log("Cannot connect to MongoDB"));
db.once("open", () => console.log("You are now connected to MongoDB Compass."));


// The pages are served by the Vite frontend (frontend folder); this server is the API only

// Use User Routes under /api/users prefix
app.use("/api/users", userRoutes);

// Use Course Routes under /api/courses prefix
app.use("/api/courses", courseRoutes);


app.listen(port, () => console.log(`Server is running at port ${port}`));
