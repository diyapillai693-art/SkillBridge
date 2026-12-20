
const User = require("../models/user");

// GET STUDENT PROFILE
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Student profile not found."
      });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch profile."
    });
  }
};


// UPDATE STUDENT PROFILE
exports.updateProfile = async (req, res) => {
  try {
    const {
      name,
      college,
      department,
      bio,
      skillsOffered,
      skillsWanted
    } = req.body;

    if (
      skillsOffered !== undefined &&
      !Array.isArray(skillsOffered)
    ) {
      return res.status(400).json({
        message: "Skills offered must be an array."
      });
    }

    if (
      skillsWanted !== undefined &&
      !Array.isArray(skillsWanted)
    ) {
      return res.status(400).json({
        message: "Skills wanted must be an array."
      });
    }

    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (college !== undefined) updates.college = college.trim();
    if (department !== undefined) updates.department = department.trim();
    if (bio !== undefined) updates.bio = bio.trim();

    if (skillsOffered !== undefined) {
      updates.skillsOffered = skillsOffered
        .map(skill => String(skill).trim())
        .filter(Boolean);
    }

    if (skillsWanted !== undefined) {
      updates.skillsWanted = skillsWanted
        .map(skill => String(skill).trim())
        .filter(Boolean);
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Student profile not found."
      });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to update profile.",
      error: error.message
    });
  }
};
