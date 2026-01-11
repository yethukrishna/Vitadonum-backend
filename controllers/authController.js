const users = require("../models/userModel");
const jwt = require("jsonwebtoken");

const calculateAge = (dob) => {
  const birthDate = new Date(dob);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
};

// user registration
exports.registerController = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      phone,
      location,
      gender,
      dob,
      bloodGroup,
      height,
      weight,
    } = req.body;

    // basic validation
    if (
      !username ||
      !email ||
      !password ||
      !phone ||
      !location ||
      !gender ||
      !dob ||
      !bloodGroup ||
      height === undefined ||
      weight === undefined
    ) {
      return res.status(400).json("All fields are required");
    }

    const age = calculateAge(dob);
    if (age < 18) {
      return res
        .status(400)
        .json("You must be at least 18 years old to register");
    }

    // normalize email (IMPORTANT)
    const normalizedEmail = email.toLowerCase();

    // check existing user
    const existingUser = await users.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json("Already registered user");
    }

    // create user
    const newUser = new users({
      username,
      email: normalizedEmail,
      password,
      phone,
      location,
      gender,
      dob,
      bloodGroup,
      height: Number(height),
      weight: Number(weight),
      role: "user",
    });

    await newUser.save();

    return res.status(200).json({
      message: "Registration successful",
      user: newUser,
    });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res.status(500).json("Registration failed");
  }
};

// user login
exports.loginController = async (req, res) => {
  try {
    console.log("LOGIN BODY:", req.body);

    if (!req.body) {
      return res.status(400).json("Request body missing");
    }

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json("Email and password required");
    }

    const existingUser = await users.findOne({ email });

    if (!existingUser) {
      return res.status(401).json("Invalid email");
    }

    if (existingUser.password !== password) {
      return res.status(401).json("Invalid password");
    }

    const token = jwt.sign(
      {
        id: existingUser._id,
        userMail: existingUser.email,
        username: existingUser.username,
        role: existingUser.role || "user",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      token,
      user: existingUser,
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json("Login failed");
  }
};

// edit user details
exports.editUserProfileController = async (req, res) => {
  console.log("🔥=== DEBUG START ===");
  console.log("1. FULL PAYLOAD:", JSON.stringify(req.payload, null, 2));
  
  try {
    // ✅ FIXED: Use email from JWT (matches your loginController)
    const userEmail = req.payload.userMail;
    console.log("2. USING EMAIL:", userEmail);
    
    const user = await users.findOne({ email: userEmail });
    console.log("3. USER FOUND:", user ? `${user.username} (${user._id})` : "NULL");
    
    if (!user) {
      console.log("❌ NO USER FOR EMAIL:", userEmail);
      return res.status(404).json("User not found");
    }

    // Your exact update logic
    const { username, phone, location, password } = req.body;
    if (username) user.username = username;
    if (phone) user.phone = phone;
    if (location) user.location = location;
    if (password) user.password = password;
    if (req.file) user.profile = req.file.filename;
    
    await user.save();
    console.log("✅ UPDATED:", user.username);
    res.status(200).json(user);
    
  } catch (err) {
    console.error("ERROR:", err);
    res.status(500).json("Profile update failed");
  }
};

exports.editAdminProfileController = async (req, res) => {
  try {
    const { username, password } = req.body;

    const adminEmail = req.payload.userMail; // from JWT

    if (!username || !password) {
      return res.status(400).json("All fields are required");
    }

    const updatedAdmin = await users.findOneAndUpdate(
      { email: adminEmail, role: "admin" },
      { username, password },
      { new: true }
    );

    if (!updatedAdmin) {
      return res.status(404).json("Admin not found");
    }

    res.status(200).json(updatedAdmin);
  } catch (err) {
    console.error("ADMIN UPDATE ERROR:", err);
    res.status(500).json("Server error");
  }
};

// admin get all users
exports.getAllUsersController = async (req, res) => {
  try {
    const allUsers = await users.find({ role: "user" }).sort({ createdAt: -1 });
    res.status(200).json(allUsers);
  } catch (err) {
    console.error("GET USERS ERROR:", err);
    res.status(500).json("Server error");
  }
};
