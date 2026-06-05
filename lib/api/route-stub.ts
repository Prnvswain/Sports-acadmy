import { errorResponse, ErrorCodes } from "@/lib/api/response";

export function notImplementedGet() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}

export function notImplementedPost() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}

export function notImplementedPut() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}

export function notImplementedPatch() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}

export function notImplementedDelete() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}
