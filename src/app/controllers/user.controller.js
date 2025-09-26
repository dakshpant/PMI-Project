import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import db from "../models/index.js";
const { User } = db;

export default {
  homeRoute: async (req, res) => {
    try {
      res.status(200).send(`Welcome to the Home Page`);
    } catch (err) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: err.message });
    }
  },
  // signUp
  signUp: async (req, res) => {
    try {
      const { name, email, password, role } = req.body;

      const existingUserCheck = await User.findOne({ where: { email } });
      if (existingUserCheck) {
        return res.status(400).json({
          message: `User already exist ! try Logging in with valid email and password..`,
        });
      }
      const newUser = await User.create({
        name,
        email,
        password,
        role,
      });
      // JWT Verification Token
      const verificationToken = jwt.sign(
        { id: newUser.id, email: newUser.email },
        process.env.JWT_SECRET,
        { expiresIn:"24h"}
      );
      console.log({ verificationToken });
      // Verification Url
const verificationUrl = `${process.env.CLIENT_URL}/verify/${verificationToken}`;




      // Node Mailer
      const transporter = nodemailer.createTransport({
        // host:`smtp.${process.env.EMAIL_FROM}`,
        service: process.env.EMAIL_SERVICE,
        auth: {
          user: process.env.EMAIL_FROM,
          pass: process.env.EMAIL_PASSWORD,
        },
      });

      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: newUser.email,
        subject: "Verify your email",
        html: `<p>Hi ${newUser.name},</p>
             <p>Click <a href="${verificationUrl}">here</a> to verify your email</p>`,
      });

      const userRes = { ...newUser.get(), password: undefined };

      res.status(201).json({
        message: `User SignUp Success!`,
        user: userRes,
      });
    } catch (error) {
      res.status(500).json({
        message: `Internal Server Error`,
        err: `${error.message}`,
      });
    }
  },
  verifyUser: async (req, res) => {
    try {
      const { token } = req.params;
      console.log({ token });
      if (!token) return res.status(400).send("Invalid request");

      let depcodeToken = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(depcodeToken.id);

      if (!user) return res.status(404).send("User not found");
      user.isVerified = true;

      res.send("✅ Email verified successfully! You can now login.");
      await user.save();

    } catch (error) {
      res.status(500).json({
        message: `Internal Server Error`,
        err: `${error.message}`,
      });
    }
  },
};

/*___________________________________________________________________________*/
// export const getUsers = async (req, res) => {
//   try {
//     const users = await User.findAll();
//     res.json(users);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Something went wrong" });
//   }
// };

// export const createUser = async (req, res) => {
//   try {
//     const user = await User.create(req.body);
//     res.status(201).json(user);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Unable to create user" });
//   }
// };
