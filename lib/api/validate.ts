import { type ZodSchema, ZodError } from "zod";
import { errorResponse, ErrorCodes } from "@/lib/api/response";

export function validateBody<T>(schema: ZodSchema<T>, body: unknown): T {
  return schema.parse(body);
}

export function validateQuery<T>(schema: ZodSchema<T>, query: unknown): T {
  return schema.parse(query);
}

export function formatZodError(error: ZodError): string {
  return error.errors
    .map((e) => `${e.path.join(".")}: ${e.message}`)
    .join("; ");
}

export function validationErrorResponse(error: ZodError) {
  return errorResponse(
    formatZodError(error),
    ErrorCodes.VALIDATION_ERROR,
    400,
  );
}
