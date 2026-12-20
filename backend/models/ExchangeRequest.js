
const mongoose = require("mongoose");

const exchangeRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Skills the sender will teach the receiver
    skillsIWillTeach: {
      type: [String],
      required: true
    },

    // Skills the sender wants to learn from the receiver
    skillsIWantToLearn: {
      type: [String],
      required: true
    },

    message: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ""
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected"],
      default: "Pending"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "ExchangeRequest",
  exchangeRequestSchema
);
