import { handleUpload } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { currentRole } from "@/lib/auth";
import { blobToken } from "@/lib/blob";

// Lets the doctor's browser upload a cover photo straight to Vercel Blob, so
// photos are not limited by the 4.5 MB Vercel allows through the site itself.
// This route only hands out a short-lived upload permission, and only to
// someone logged in as the doctor.
// Called by upload() in src/app/manage/doctor/posts/PostEditor.js.

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

export async function POST(request) {
  if ((await currentRole()) !== "doctor") {
    return NextResponse.json({ error: "Log in as the doctor to upload photos." }, { status: 401 });
  }
  if (!blobToken()) {
    return NextResponse.json({ error: "Photo uploads are not set up yet (BLOB_READ_WRITE_TOKEN)." }, { status: 503 });
  }
  try {
    const body = await request.json();
    const result = await handleUpload({
      body,
      request,
      token: blobToken(),
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith("blog/")) throw new Error("Photos must be saved under blog/.");
        return { allowedContentTypes: IMAGE_TYPES, addRandomSuffix: true };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error?.message ?? "The upload could not be started." }, { status: 400 });
  }
}
