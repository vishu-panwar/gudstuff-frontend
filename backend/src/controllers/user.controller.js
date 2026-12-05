import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

// ==============================
// GET CURRENT USER
// ==============================
export const getCurrentUser = async (req, res, next) => {
  try {
    return res.status(200).json(
      new ApiResponse(
        200,
        { user: req.user },
        "Profile fetched successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

// ==============================
// UPDATE USER PROFILE
// ==============================
export const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      throw new ApiError(400, "Name is required");
    }

    const user = req.user;

    user.name = name.trim();

    await user.save();

    return res.status(200).json(
      new ApiResponse(
        200,
        user,
        "Profile updated successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};