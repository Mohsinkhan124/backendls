import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import userModel from "./model/userModel.js";
import jwt from "jsonwebtoken";
import cors from "cors";
import "dotenv/config";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

const uri = process.env.URI;
const PORT = process.env.PORT;

const connectDB = async () => {
  try {
    await mongoose.connect(uri);
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.log("❌ MongoDB error:", error.message);
  }
};

connectDB();

mongoose.connection.on("connected", () => {
  console.log("✅ Mongoose connected to DB");
});

mongoose.connection.on("error", (err) => {
  console.log("❌ Mongoose error:", err.message);
});


// Singup

app.post("/api/v1/signup", async (req, res) => {
    try {
        const {name, email, password} = req.body;

         if (!name || !email || !password) {
         res.status(400).json({
        message: "requried fields are missing...",
        status: false,
      });
      return;
    }

     const emailExist = await userModel.findOne({ email });

    if (emailExist !== null) {
      res.json({
        message: "Email already exist",
        status: false,
      });

      return;
    }

     const encrptPassword = await bcrypt.hash(password, 10);

    let userObj = {
      name,
      email,
      password: encrptPassword,
    };

    const createUser = await userModel.create(userObj);

    res.status(201).json({
      message: "user create successfully..",
      status: true,
      createUser,
    });    

    } catch (error) {
      res.status(500).json({
      success: false,
      message: error.message
    });
    }
})


// login api

app.post("/api/v1/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        message: "requried fields are missing...",
        status: false,
      });
      return;
    }

    const emailExist = await userModel.findOne({ email });

    if (!emailExist) {
      res.status(404).json({
        message: "invalid email and password",
        status: false,
      });

      return;
    }

    const matchPassword = await bcrypt.compare(password, emailExist.password);

    if (!matchPassword) {
      res.status(404).json({
        message: "invalid email and password",
        status: false,
      });
      return;
    }

    let obj = {
      email,
      password,
    };

    var token = await jwt.sign(
      obj,

      process.env.JWT_SECRET_KEY,
      { expiresIn: "1y" },
    );


    res.status(200).json({
      message: "login successfully.",
      status: true,
      token,
    });
  } catch (error) {
    res.status(500).json({
      message: error,
      status: false,
    });
  }
});


app.listen(PORT, () => {
    console.log("Server is runnig");    
})