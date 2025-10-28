import { google } from "googleapis";
import { JWT } from "google-auth-library";
import stream from "stream";
require("dotenv").config();

interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
}

const SCOPES = ["https://www.googleapis.com/auth/drive"];

// Initialize Google Drive API
export const initializeDrive = async () => {
  const auth = new JWT({
    email: process.env.GOOGLE_CLIENT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    scopes: SCOPES,
  });

  await auth.authorize();
  return google.drive({ version: "v3", auth });
};

const verifyFolderAccess = async (drive: any, folderId: string) => {
  try {
    await drive.files.get({
      fileId: folderId,
      fields: "id, name, mimeType",
    });
    return true;
  } catch (error: any) {
    console.error(
      `Folder verification failed for ID ${folderId}:`,
      error.message
    );
    return false;
  }
};

// Upload file to Google Drive and return shareable link
export const uploadToDrive = async (file: Express.Multer.File) => {
  try {
    console.log(
      `📤 Processing upload: ${file.originalname} (${file.size} bytes)`
    );
    const drive = await initializeDrive();

    const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID as string;
    let parents: string[] | undefined;

    console.log(`🔍 Verifying folder access for ID: ${folderId}`);
    const folderExists = await verifyFolderAccess(drive, folderId);
    if (folderExists) {
      parents = [folderId];
      console.log(`✅ Uploading to folder: ${folderId}`);
    } else {
      console.warn(
        `⚠️ Folder ${folderId} not accessible, uploading to root directory`
      );
      parents = undefined; // Upload to root
    }

    const fileMetadata = {
      name: `${Date.now()}_${file.originalname}`,
      ...(parents && { parents }),
    };

    // Convert buffer to stream
    const bufferStream = new stream.PassThrough();
    bufferStream.end(file.buffer);

    const media = {
      mimeType: file.mimetype,
      body: bufferStream,
    };

    console.log(`🚀 Starting upload for file: ${fileMetadata.name}`);
    console.log(`📋 Upload metadata:`, JSON.stringify(fileMetadata, null, 2));

    let uploadResponse = null;
    try {
      uploadResponse = await drive.files.create({
        requestBody: fileMetadata,
        media,
        fields: "webViewLink, id",
      });
    } catch (uploadError: any) {
      console.error(`❌ Upload API call failed:`, uploadError.message);

      // If folder-specific upload fails, try uploading to root as fallback
      if (parents && uploadError.code === 404) {
        console.log(`🔄 Retrying upload to root directory...`);
        const rootFileMetadata = {
          name: `${Date.now()}_${file.originalname}`,
        };

        const rootBufferStream = new stream.PassThrough();
        rootBufferStream.end(file.buffer);
      } else {
        throw uploadError;
      }
    }

    if (!uploadResponse?.data.id) {
      throw new Error("Upload succeeded but no file ID returned");
    }

    console.log(
      `✅ File uploaded successfully with ID: ${uploadResponse.data.id}`
    );

    // Make file public
    try {
      await drive.permissions.create({
        fileId: uploadResponse.data.id,
        requestBody: {
          role: "reader",
          type: "anyone",
        },
      });
      console.log(`🔓 File permissions set to public`);
    } catch (permissionError: any) {
      console.warn(
        `⚠️ Failed to set public permissions:`,
        permissionError.message
      );
    }

    const fileLink =
      uploadResponse.data.webViewLink ||
      `https://drive.google.com/file/d/${uploadResponse.data.id}/view`;
    console.log(`🔗 File accessible at: ${fileLink}`);

    return fileLink;
  } catch (error: any) {
    console.error("❌ Google Drive upload error:", error);

    if (error.code === 404) {
      throw new Error(
        `Google Drive API returned 404. This could mean: 1) Invalid folder ID (${process.env.GOOGLE_DRIVE_FOLDER_ID}), 2) Service account lacks access, or 3) Google Drive API is not enabled.`
      );
    } else if (error.code === 403) {
      throw new Error(
        "Permission denied. Ensure your service account has Google Drive API access and proper permissions."
      );
    } else if (error.message?.includes("File not found")) {
      throw new Error(
        `Folder not found or inaccessible: ${process.env.GOOGLE_DRIVE_FOLDER_ID}. Check folder ID and service account permissions.`
      );
    } else if (error.code === 401) {
      throw new Error(
        "Authentication failed. Check your service account credentials and ensure the private key is properly formatted."
      );
    }

    throw new Error(`File upload failed: ${error.message}`);
  }
};
