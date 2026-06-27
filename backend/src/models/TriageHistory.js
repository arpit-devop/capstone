import mongoose from "mongoose";

const TriageHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  symptoms: {
    type: String,
    required: true,
  },
  followUpAnswers: [{
    id: String,
    question: String,
    answer: String,
  }],
  prediction: {
    primarySpecialty: {
      specialty: String,
      confidence: Number,
      description: String,
      matchedSymptoms: [String],
    },
    urgency: {
      level: String,
      action: String,
    },
    allSpecialties: [
      {
        specialty: String,
        confidence: Number,
      },
    ],
    recommendation: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("TriageHistory", TriageHistorySchema);
