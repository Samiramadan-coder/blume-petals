// Shared by the server route that generates the bouquet and the builder UI that
// shows the result, so it must not import anything server-only.

export type BouquetGenerationErrorCode =
  | "unauthorized"
  | "rate_limited"
  | "invalid_request"
  | "missing_api_key"
  | "missing_container"
  | "no_flowers"
  | "flower_unavailable"
  | "invalid_image"
  | "too_many_flowers"
  | "no_image_returned"
  | "request_failed";

export class BouquetGenerationError extends Error {
  code: BouquetGenerationErrorCode;

  constructor(code: BouquetGenerationErrorCode, message: string) {
    super(message);
    this.name = "BouquetGenerationError";
    this.code = code;
  }
}
