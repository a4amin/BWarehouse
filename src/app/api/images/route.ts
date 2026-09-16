import { NextResponse } from "next/server";
import sharp from "sharp";
import { requireUser, rateLimit } from "@/lib/auth";
import { db } from "@/lib/db";
import { route, HttpError } from "@/lib/http";
export const POST = route(async (request) => {
  const user = await requireUser(["seller", "superadmin"]);
  await rateLimit(`upload:${user.id}`, 100, 3600);
  if (Number(request.headers.get("content-length")) > 3500000)
    throw new HttpError(413, "Choose an image smaller than 3 MB.");
  const form = await request.formData(),
    file = form.get("file");
  if (
    !(file instanceof File) ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 3000000
  )
    throw new HttpError(400, "Choose a JPG, PNG or WebP photo under 3 MB.");
  let image: Buffer;
  try {
    image = await sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 40000000,
    })
      .rotate()
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    throw new HttpError(
      400,
      "This image could not be opened. Try a different photo.",
    );
  }
  if (image.length > 1500000)
    throw new HttpError(400, "Please choose a smaller photo.");
  const [result] =
    await db()`insert into warehouse.images(owner_id,data) values (${user.id},${image}) returning id`;
  return NextResponse.json(
    { id: result.id, url: `/api/images/${result.id}` },
    { status: 201 },
  );
});
