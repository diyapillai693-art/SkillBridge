
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    college: {
      type: String,
      required: true
    },

    department: {
      type: String,
      required: true
    },

    bio: {
      type: String,
      default: ""
    },

    skillsOffered: {
      type: [String],
      default: []
    },

    skillsWanted: {
      type: [String],
      default: []
    },

    // Password Reset Fields
    resetPasswordToken: {
      type: String,
      select: false
    },

    resetPasswordExpires: {
      type: Date,
      select: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
