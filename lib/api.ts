import type { z } from "zod";

export function fail(error: string, status = 400, fields?: Record<string, string>) {
  return Response.json({ error, fields }, { status });
}

export function ok<T>(data: T, status = 200) {
  return Response.json(data, { status });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    const text = await request.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.join(".") : "form";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "That request looked invalid.";
}

export function serverError(error: unknown, context: string) {
  console.error(`[tempo] ${context}`, error);
  return fail("Something went wrong on our side. Please try again.", 500);
}
