const HEALTH_PATH = "/health";
const CHILE_TIMEZONE = "America/Santiago";

function formatChileanLogTimestamp(date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: CHILE_TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const pick = (type) =>
    parts.find((part) => part.type === type)?.value ?? "00";

  return `${pick("day")}-${pick("month")}-${pick("year")}:${pick("hour")}:${pick("minute")}:${pick("second")}`;
}

export function requestLogger(request, response, next) {
  if (request.path === HEALTH_PATH) {
    next();
    return;
  }

  const startTimeMs = Date.now();

  response.on("finish", () => {
    const durationMs = Date.now() - startTimeMs;
    const timestamp = formatChileanLogTimestamp(new Date());
    console.log(
      `${timestamp} ${request.method} ${request.path} ${response.statusCode} ${durationMs}ms`,
    );
  });

  next();
}
