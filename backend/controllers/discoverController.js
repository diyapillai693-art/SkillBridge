
const User = require("../models/user");

// DISCOVER STUDENTS
exports.getStudents = async (req, res) => {
  try {
    const { search, skill } = req.query;

    const query = {
      _id: { $ne: req.userId }
    };

    if (search) {
      query.name = {
        $regex: search.trim(),
        $options: "i"
      };
    }

    if (skill) {
      query.skillsOffered = {
        $elemMatch: {
          $regex: skill.trim(),
          $options: "i"
        }
      };
    }

    const students = await User.find(query)
      .select("-password -email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Students fetched successfully",
      count: students.length,
      students
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch students."
    });
  }
};

// HELPER: NORMALIZE SKILL NAMES
const normalizeSkill = (skill) => {
  return String(skill).trim().toLowerCase();
};

// GET MUTUAL SKILL MATCHES
exports.getMutualMatches = async (req, res) => {
  try {
    // Get the currently logged-in student
    const currentUser = await User.findById(req.userId)
      .select("skillsOffered skillsWanted");

    if (!currentUser) {
      return res.status(404).json({
        message: "Student profile not found."
      });
    }

    // Get all other students
    const students = await User.find({
      _id: { $ne: req.userId }
    })
      .select("-password -email")
      .sort({ createdAt: -1 });

    const mySkillsOffered = currentUser.skillsOffered || [];
    const mySkillsWanted = currentUser.skillsWanted || [];

    // Find students who have a mutual skill match
    const matches = students
      .map((student) => {
        const theirWantedSkills = new Set(
          (student.skillsWanted || []).map(normalizeSkill)
        );

        const myWantedSkills = new Set(
          mySkillsWanted.map(normalizeSkill)
        );

        // Skills you can teach the other student
        const youCanTeachThem = mySkillsOffered.filter(
          skill => theirWantedSkills.has(normalizeSkill(skill))
        );

        // Skills they can teach you
        const theyCanTeachYou = (
          student.skillsOffered || []
        ).filter(
          skill => myWantedSkills.has(normalizeSkill(skill))
        );

        // Both students must benefit from the exchange
        if (
          youCanTeachThem.length === 0 ||
          theyCanTeachYou.length === 0
        ) {
          return null;
        }

        return {
          ...student.toObject(),
          youCanTeachThem,
          theyCanTeachYou
        };
      })
      .filter(Boolean);

    return res.status(200).json({
  message: "Skill matches fetched successfully.",
  count: matches.length,
  matches
});

  } catch (error) {
    console.error("Skill matching error:", error);

    return res.status(500).json({
      message: "Unable to find skill matches."
    });
  }
};
