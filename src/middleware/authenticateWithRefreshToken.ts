import { Request, Response, NextFunction } from "express";
import { verifyRefreshToken } from "../utils/jwt";

export const authenticateWithRefreshToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      return res.status(401).json({ message: "Access Denied" });
    }

    const decoded = verifyRefreshToken(token);
    if (decoded && typeof decoded === "object" && "id" in decoded) {
      (req as any).user = { id: decoded.id };
      return next(); // only call next once here
    } else {
      return res.status(403).json({ message: "Invalid refresh token" });
    }
  } catch (error) {
    return res
      .status(403)
      .json({ message: "Invalid or expired refresh token" });
  }
};
