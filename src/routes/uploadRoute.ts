import express, { Request, Response } from "express";
import { uploadToDrive } from "../utils/file-upload/googleDrive";
import multer from "multer";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// POST /upload
router.post("/", upload.single("file"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, error: "No file uploaded" });
    }

    console.log(
      `📤 Processing upload: ${req.file.originalname} (${req.file.size} bytes)`
    );

    if (req.file.size > 10 * 1024 * 1024) {
      // 10MB limit
      return res
        .status(400)
        .json({ success: false, error: "File size exceeds 10MB limit" });
    }

    const fileLink = await uploadToDrive(req.file);

    console.log(`✅ Upload completed successfully: ${fileLink}`);

    res.status(200).json({
      success: true,
      message: "File uploaded successfully",
      link: fileLink,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });
  } catch (error: any) {
    console.error("❌ Upload route error:", error);

    res.status(500).json({
      success: false,
      error: error.message,
      ...(process.env.NODE_ENV === "development" && {
        debug: {
          folderId: process.env.GOOGLE_DRIVE_FOLDER_ID,
          serviceAccountEmail: process.env.GOOGLE_CLIENT_EMAIL,
        },
      }),
    });
  }
});

export default router;
