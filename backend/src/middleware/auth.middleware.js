import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

const verifyJWT = async (req, res, next) => {
  try {
    // 1. Extract token
    const cookieToken = req.cookies?.token;
    const authHeader = req.headers.authorization;

    let headerToken = null;

    if (authHeader) {
      const parts = authHeader.trim().split(/\s+/);

      if (parts.length === 2 && parts[0].toLowerCase() === "bearer") {
        headerToken = parts[1];
      }
    }

    // SECURITY: Prefer cookie over header (more secure against XSS)
    const token = cookieToken || headerToken;

    if (!token) {
      throw new ApiError(401, "Unauthorized: Please login first");
    }

    // 2. Verify JWT
    // SECURITY: Explicitly validate algorithm to prevent "none" algorithm attack
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"], // Only allow HS256
      complete: true, // Get full token with header
    });
    
    // SECURITY: Validate token algorithm in header
    if (decodedToken.header.alg !== 'HS256') {
      throw new ApiError(401, "Invalid token algorithm");
    }
    
    const payload = decodedToken.payload;

    // 3. Validate payload structure
    if (!payload.id || typeof payload.id !== "string") {
      throw new ApiError(401, "Invalid authentication token");
    }

    // 4. Fetch user and password-change timestamp
    const user = await User.findById(payload.id).select(
      "-password -__v +passwordChangedAt +activeSessions"
    );

    if (!user) {
      throw new ApiError(401, "User no longer exists");
    }

    // 5. Account status check
    if (!user.isActive) {
      throw new ApiError(403, "Your account has been deactivated");
    }
    
    // 6. SECURITY: Validate session still exists (after password change, sessions are cleared)
    if (payload.sessionId && user.activeSessions) {
      const sessionExists = user.activeSessions.some(
        s => s.sessionId === payload.sessionId
      );
      
      if (!sessionExists) {
        throw new ApiError(
          401,
          "Session expired or invalidated. Please login again."
        );
      }
    }

    // 7. Invalidate tokens issued before password change
    if (user.passwordChangedAt && payload.iat) {
      const passwordChangedTimestamp = Math.floor(
        user.passwordChangedAt.getTime() / 1000
      );

      if (payload.iat < passwordChangedTimestamp) {
        throw new ApiError(
          401,
          "Session expired. Please login again."
        );
      }
    }

    // 8. Attach user and session info
    req.user = user;
    req.sessionId = payload.sessionId;

    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }

    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return next(
        new ApiError(401, "Invalid or expired authentication token")
      );
    }

    next(error);
  }
};

export default verifyJWT;