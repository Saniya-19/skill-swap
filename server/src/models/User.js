import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    bio: {
      type: String,
      maxlength: [300, "Bio cannot exceed 300 characters"],
      trim: true,
      default: "",
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    creditBalance: {
      type: Number,
      default: 0,
      min: [0, "Credit balance cannot be negative"],
    },
    heldCredits: {
      type: Number,
      default: 0,
      min: [0, "Held credits cannot be negative"],
    },
    ratingAvg: {
      type: Number,
      default: 0,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    refreshTokens: {
      type: [String],
      select: false,
      default: [],
      validate: {
        validator(tokens) {
          return tokens.length <= 5;
        },
        message: "Cannot store more than 5 refresh tokens",
      },
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

const hideSecrets = (_doc, ret) => {
  delete ret.password;
  delete ret.refreshTokens;
  delete ret.__v;
  return ret;
};

userSchema.set("toJSON", { transform: hideSecrets });
userSchema.set("toObject", { transform: hideSecrets });

const User = mongoose.model("User", userSchema);

export default User;
