const User = require("../model/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function getAuthCookieName() {
  return process.env.AUTH_COOKIE || "auth-token";
}

function getCookieOptions(isClearing = false) {
  const isProd = process.env.NODE_ENV === "production";
  const base = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
  };
  return isClearing
    ? { ...base, maxAge: 0 }
    : { ...base, maxAge: 7 * 24 * 60 * 60 * 1000 };
}

function extractMongooseError(error) {
  if (error?.errors) {
    const firstKey = Object.keys(error.errors)[0];
    if (firstKey && error.errors[firstKey]?.message) {
      return error.errors[firstKey].message;
    }
  }
  if (error?.code === 11000) {
    return "Email is already registered";
  }
  return error?.message || "Invalid request data";
}

async function createUser(req, res) {
  try {
    const { name, email, password, age, profileImage } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
        error: "Name, email, and password are required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const trimmedName = String(name).trim();

    if (trimmedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 2 characters long",
        error: "Name must be at least 2 characters long",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
        error: "Please provide a valid email address",
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
        error: "Password must be at least 8 characters long",
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already registered",
        error: "User already registered",
        result: "User already registered",
      });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashPassword,
      ...(age !== undefined ? { age } : {}),
      ...(profileImage ? { profileImage } : {}),
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully!",
      result: "User registered successfully!",
      user: {
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    const errorMsg = extractMongooseError(error);
    return res.status(400).json({
      success: false,
      message: errorMsg,
      error: errorMsg,
    });
  }
}

async function loginUser(req, res) {
  const { email, password } = req.body || {};

  try {
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and Password are required!",
        error: "Email and Password are required!",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
        error: "Invalid email or password",
      });
    }

    const isMatched = await bcrypt.compare(password, existingUser.password);

    if (!isMatched) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
        error: "Invalid email or password",
      });
    }

    existingUser.lastLogin = new Date();
    await existingUser.save();

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Server authentication is not configured (missing JWT_SECRET)",
        error: "Server authentication is not configured (missing JWT_SECRET)",
      });
    }

    const payload = {
      userId: existingUser._id.toString(),
    };

    const Auth_Token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie(getAuthCookieName(), Auth_Token, getCookieOptions(false));

    return res.status(200).json({
      success: true,
      message: "User logged in successfully",
      result: "User logged in successfully",
      Auth_Token,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Login failed",
      error: error.message || "Login failed",
    });
  }
}

async function getLoggedUser(req, res) {
  const userId = req.userId;

  try {
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated - please log in",
        error: "Not authenticated - please log in",
      });
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
        error: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      result: {
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    console.error("getLoggedUser error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: "Internal server error",
    });
  }
}

async function updateProfile(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
        error: "Not authenticated",
      });
    }

    const { name, profileImage } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (trimmed.length < 2) {
        return res.status(400).json({
          success: false,
          message: "Name must be at least 2 characters long",
          error: "Name must be at least 2 characters long",
        });
      }
      updates.name = trimmed;
    }

    if (profileImage !== undefined) {
      updates.profileImage = String(profileImage).trim();
    }

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
        error: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      result: {
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: extractMongooseError(error),
      error: extractMongooseError(error),
    });
  }
}

async function logoutUser(req, res) {
  try {
    res.cookie(getAuthCookieName(), "", getCookieOptions(true));
    return res.status(200).json({
      success: true,
      message: "Logout Successfully!",
      result: "Logout Successfully!",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong!",
      result: "Something went wrong!",
    });
  }
}

module.exports = {
  createUser,
  loginUser,
  getLoggedUser,
  updateProfile,
  logoutUser,
};
