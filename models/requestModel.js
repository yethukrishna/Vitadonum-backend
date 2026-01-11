const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
    },

    patientName: {
      type: String,
      required: true,
    },

    age: {
      type: Number,
      required: true,
    },

    bloodGroup: {
      type: String,
      required: true,
    },

    hospital: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    bystander: {
      type: String,
      required: true,
    },

    contact: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("requests", requestSchema);
