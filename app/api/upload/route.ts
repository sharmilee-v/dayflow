import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { destroyAsset, uploadAttachment, uploadAvatars } from "@/lib/cloudinary";
import { fail, ok, readJson, serverError } from "@/lib/api";
import {
  ALLOWED_ATTACHMENT_TYPES,
  ALLOWED_AVATAR_TYPES,
  MAX_ATTACHMENT_BYTES,
  MAX_AVATAR_BYTES,
} from "@/lib/constants";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("We couldn't read that upload.", 422);
  }

  const file = form.get("file");
  const kind = String(form.get("kind") ?? "attachment");

  if (!(file instanceof File)) return fail("Choose a file to upload.", 422);
  if (file.size === 0) return fail("That file is empty.", 422);

  try {
    if (kind === "avatar") {
      if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
        return fail("Use a PNG, JPG, WEBP or AVIF image for your avatar.", 422);
      }
      if (file.size > MAX_AVATAR_BYTES) {
        return fail("Avatars must be under 5 MB.", 422);
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const result = await uploadAvatars(buffer);
      const { users } = await getCollections();

      if (user.imagePublicId) {
        destroyAsset(user.imagePublicId).catch(() => undefined);
      }

      await users.updateOne(
        { _id: new ObjectId(user.id) },
        {
          $set: {
            image: result.secure_url,
            imagePublicId: result.public_id,
            updatedAt: new Date(),
          },
        },
      );

      return ok({
        asset: {
          url: result.secure_url,
          publicId: result.public_id,
          name: file.name,
          type: file.type,
          size: result.bytes ?? file.size,
          width: result.width,
          height: result.height,
        },
      });
    }

    if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) {
      return fail("Attach an image or a PDF (PNG, JPG, WEBP, GIF, AVIF or PDF).", 422);
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      return fail("Attachments must be under 10 MB.", 422);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadAttachment(buffer, file.name);

    return ok({
      attachment: {
        url: result.secure_url,
        publicId: result.public_id,
        name: file.name,
        type: file.type,
        size: result.bytes ?? file.size,
        width: result.width,
        height: result.height,
      },
    });
  } catch (error) {
    return serverError(error, "upload");
  }
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to continue.", 401);

  const body = (await readJson(request)) as { publicId?: unknown } | null;
  const publicId = typeof body?.publicId === "string" ? body.publicId : "";
  if (!publicId) return fail("Nothing to remove.", 422);

  try {
    const { users, tasks } = await getCollections();
    const isAvatar = user.imagePublicId === publicId;
    const ownsAttachment = isAvatar
      ? false
      : Boolean(await tasks.findOne({ userId: user.id, "attachments.publicId": publicId }));

    if (!isAvatar && !ownsAttachment) return fail("That file isn't yours.", 404);

    await destroyAsset(publicId);

    if (isAvatar) {
      await users.updateOne(
        { _id: new ObjectId(user.id) },
        { $set: { image: null, imagePublicId: null, updatedAt: new Date() } },
      );
    }

    return ok({ ok: true });
  } catch (error) {
    return serverError(error, "upload:delete");
  }
}
