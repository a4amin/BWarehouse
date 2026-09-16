import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = new Set([
    new URL(request.url).origin,
    ...(process.env.APP_URL ? [new URL(process.env.APP_URL).origin] : []),
  ]);
  if (!origin || !allowed.has(origin))
    throw new HttpError(403, "Please refresh the page and try again.");
}
export function handleError(error: unknown) {
  if (error instanceof HttpError)
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  if (error instanceof ZodError)
    return NextResponse.json(
      { error: error.issues[0]?.message || "Please check your details." },
      { status: 400 },
    );
  if (error instanceof SyntaxError)
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  // Log codes only: database/SMTP error messages may contain credentials or user details.
  console.error(
    "Warehouse request failed",
    error && typeof error === "object" && "code" in error
      ? error.code
      : "SERVICE_ERROR",
  );
  return NextResponse.json(
    {
      error:
        "This service is temporarily unavailable. Please try again shortly.",
    },
    { status: 503 },
  );
}
export function route(fn: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    try {
      if (!["GET", "HEAD"].includes(request.method)) checkOrigin(request);
      return await fn(request);
    } catch (e) {
      return handleError(e);
    }
  };
}
