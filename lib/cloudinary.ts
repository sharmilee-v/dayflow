import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

function configured() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to .env.local.",
    );
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return cloudinary;
}

export async function uploadAvatars(buffer: Buffer): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = configured().uploader.upload_stream(
      {
        folder: "tempo/avatars",
        resource_type: "image",
        transformation: [
          { width: 512, height: 512, crop: "fill", gravity: "face" },
          { quality: "auto", fetch_format: "auto" },
        ],
        overwrite: true,
        invalidate: true,
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"));
        resolve(result);
      },
    );
    stream.end(buffer);
  });
}

export async function uploadAttachment(buffer: Buffer, fileName: string): Promise<UploadApiResponse> {
  const sanitized = fileName.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80);
  return new Promise((resolve, reject) => {
    const stream = configured().uploader.upload_stream(
      {
        folder: "tempo/attachments",
        resource_type: "auto",
        public_id: `${Date.now()}-${sanitized}`,
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"));
        resolve(result);
      },
    );
    stream.end(buffer);
  });
}

export async function destroyAsset(publicId: string) {
  const client = configured();
  const types: Array<"image" | "raw" | "video"> = ["image", "raw", "video"];
  for (const resource_type of types) {
    try {
      const result = await client.uploader.destroy(publicId, { resource_type, invalidate: true });
      if (result.result === "ok" || result.result === "not found") return result.result;
    } catch {
      // try the next resource type
    }
  }
  return "not found";
}
