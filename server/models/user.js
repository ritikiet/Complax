import mongoose from "mongoose";
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 64,
    },
    picture: {
      type: String,
      default: "null",
    },
    role: {
      type: [String],
      default: ["employee"],
      enum: ["employee", "admin"],
    },
    department: {
      type: String,
      trim: true,
      default: "General",
    },
    phone: {
      type: String,
      trim: true,
      default: "Not Provided",
    },
    address: {
      type: String,
      trim: true,
      default: "Not Provided",
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
