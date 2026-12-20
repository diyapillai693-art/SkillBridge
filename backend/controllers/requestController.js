
const mongoose = require("mongoose");
const User = require("../models/user");
const ExchangeRequest = require("../models/ExchangeRequest");

// Normalize skill names for case-insensitive comparison
const normalizeSkill = (skill) =>
  String(skill).trim().toLowerCase();

// Remove empty and duplicate skill names
const cleanSkills = (skills) => {
  return [
    ...new Map(
      skills
        .map(skill => String(skill).trim())
        .filter(Boolean)
        .map(skill => [normalizeSkill(skill), String(skill).trim()])
    ).values()
  ];
};

// SEND EXCHANGE REQUEST
exports.createRequest = async (req, res) => {
  try {
    const {
      receiverId,
      skillsIWillTeach,
      skillsIWantToLearn,
      message = ""
    } = req.body;

    if (!mongoose.isValidObjectId(receiverId)) {
      return res.status(400).json({
        message: "Please provide a valid student ID."
      });
    }

    if (receiverId === req.userId.toString()) {
      return res.status(400).json({
        message: "You cannot send a request to yourself."
      });
    }

    if (
      !Array.isArray(skillsIWillTeach) ||
      !Array.isArray(skillsIWantToLearn)
    ) {
      return res.status(400).json({
        message: "Both skill lists must be arrays."
      });
    }

    const teachSkills = cleanSkills(skillsIWillTeach);
    const learnSkills = cleanSkills(skillsIWantToLearn);

    if (!teachSkills.length || !learnSkills.length) {
      return res.status(400).json({
        message: "A mutual exchange must include skills in both directions."
      });
    }

    if (typeof message !== "string" || message.length > 300) {
      return res.status(400).json({
        message: "Message must be 300 characters or fewer."
      });
    }

    const sender = await User.findById(req.userId)
      .select("skillsOffered skillsWanted");

    const receiver = await User.findById(receiverId)
      .select("skillsOffered skillsWanted");

    if (!sender || !receiver) {
      return res.status(404).json({
        message: "Student account not found."
      });
    }

    const senderOffers = new Set(
      sender.skillsOffered.map(normalizeSkill)
    );

    const senderWants = new Set(
      sender.skillsWanted.map(normalizeSkill)
    );

    const receiverOffers = new Set(
      receiver.skillsOffered.map(normalizeSkill)
    );

    const receiverWants = new Set(
      receiver.skillsWanted.map(normalizeSkill)
    );

    const validTeachSkills = teachSkills.every(skill =>
      senderOffers.has(normalizeSkill(skill)) &&
      receiverWants.has(normalizeSkill(skill))
    );

    const validLearnSkills = learnSkills.every(skill =>
      senderWants.has(normalizeSkill(skill)) &&
      receiverOffers.has(normalizeSkill(skill))
    );

    if (!validTeachSkills || !validLearnSkills) {
      return res.status(400).json({
        message: "The requested skills do not match both student profiles."
      });
    }

    const existingRequest = await ExchangeRequest.findOne({
      sender: req.userId,
      receiver: receiverId,
      status: "Pending"
    });

    if (existingRequest) {
      return res.status(409).json({
        message: "You already have a pending request for this student."
      });
    }

    const request = await ExchangeRequest.create({
      sender: req.userId,
      receiver: receiverId,
      skillsIWillTeach: teachSkills,
      skillsIWantToLearn: learnSkills,
      message: message.trim()
    });

    return res.status(201).json({
      message: "Exchange request sent successfully.",
      request
    });

  } catch (error) {
    console.error("Create request error:", error);

    return res.status(500).json({
      message: "Unable to send exchange request."
    });
  }
};


// GET SENT AND RECEIVED REQUESTS
exports.getRequests = async (req, res) => {
  try {
    const requests = await ExchangeRequest.find({
      $or: [
        { sender: req.userId },
        { receiver: req.userId }
      ]
    })
      .populate("sender", "name college department")
      .populate("receiver", "name college department")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Exchange requests fetched successfully.",
      count: requests.length,
      requests
    });

  } catch (error) {
    console.error("Get requests error:", error);

    return res.status(500).json({
      message: "Unable to fetch exchange requests."
    });
  }
};


// ACCEPT OR REJECT A REQUEST
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid request ID."
      });
    }

    if (!["Accepted", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Accepted or Rejected."
      });
    }

    const request = await ExchangeRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        message: "Exchange request not found."
      });
    }

    // Only the receiving student can respond
    if (request.receiver.toString() !== req.userId.toString()) {
      return res.status(403).json({
        message: "You are not allowed to respond to this request."
      });
    }

    if (request.status !== "Pending") {
      return res.status(409).json({
        message: "This request has already been processed."
      });
    }

    request.status = status;
    await request.save();

    await request.populate("sender", "name college department");
    await request.populate("receiver", "name college department");

    return res.status(200).json({
      message: `Exchange request ${status.toLowerCase()} successfully.`,
      request
    });

  } catch (error) {
    console.error("Update request error:", error);

    return res.status(500).json({
      message: "Unable to update exchange request."
    });
  }
};
