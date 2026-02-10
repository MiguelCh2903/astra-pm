import { ZodError } from "zod";

export class AstraError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AstraError";
  }
}

export class NotFoundError extends AstraError {
  constructor(entity: string, id: string) {
    super(`${entity} with id '${id}' not found.`);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends AstraError {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class ConflictError extends AstraError {
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

export function handleToolError(error: unknown): {
  isError: true;
  content: Array<{ type: "text"; text: string }>;
} {
  let message: string;

  if (error instanceof NotFoundError) {
    message = error.message;
  } else if (error instanceof ValidationError) {
    message = `Validation error: ${error.message}`;
  } else if (error instanceof ConflictError) {
    message = `Conflict: ${error.message}`;
  } else if (error instanceof ZodError) {
    const details = error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    message = `Invalid input: ${details}`;
  } else if (error instanceof Error) {
    message = `Unexpected error: ${error.message}`;
  } else {
    message = `Unexpected error: ${String(error)}`;
  }

  return {
    isError: true,
    content: [{ type: "text", text: message }],
  };
}
