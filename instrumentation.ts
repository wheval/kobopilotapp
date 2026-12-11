import type { Instrumentation } from "next";

/**
 * Server error reporting. Writes one structured line per error, which Vercel's runtime
 * logs collect (and log drains / an error service can pick up later). Deliberately no
 * request headers or bodies: those can carry personal data.
 */
export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context
) => {
  const error = err as Error & { digest?: string };
  console.error(
    JSON.stringify({
      level: "error",
      source: "next",
      message: error.message,
      digest: error.digest,
      method: request.method,
      path: request.path,
      routePath: context.routePath,
      routeType: context.routeType,
    })
  );
};
