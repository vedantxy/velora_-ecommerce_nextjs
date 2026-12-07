import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/auth-helpers";

export async function parseJsonBody<T = unknown>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new ServiceError("Malformed JSON in request body.", 400);
  }
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof ServiceError) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: err.status }
    );
  }

  return NextResponse.json(
    { success: false, message: "Internal server error." },
    { status: 500 }
  );
}
