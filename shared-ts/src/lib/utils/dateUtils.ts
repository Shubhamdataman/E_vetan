// dateUtils.ts

/**
 * Returns the current server date and time in multiple formats.
 * @returns [datePart, timePart, fullDateTime] - All strings
 */
export const getServerDateTime = (): [string, string, string] => {
  const currentDate = new Date();

  const day = currentDate.getDate().toString().padStart(2, "0");
  const month = currentDate.toLocaleString("default", { month: "short" });
  const year = currentDate.getFullYear();
  const hours = currentDate.getHours().toString().padStart(2, "0");
  const minutes = currentDate.getMinutes().toString().padStart(2, "0");

  const datePart = `${day}-${month}-${year}`;
  const timePart = `${hours}.${minutes}`;
  const fullDateTime = `${datePart} ${timePart}`;

  return [datePart, timePart, fullDateTime];
};

/**
 * Returns current server timestamp in ISO string format.
 */
export const getServerTimestamp = (): string => new Date().toISOString();

/**
 * Returns current server timestamp in milliseconds (number).
 */
export const getServerTimestampLong = (): number => new Date().getTime();

/**
 * Returns current Unix timestamp (seconds since epoch).
 */
export const getUnixTimestamp = (): number => Math.floor(new Date().getTime() / 1000);

/**
 * Converts a date string to Unix timestamp (seconds since epoch).
 * @param dateString - Any valid date string (ISO, YYYY-MM-DD, etc.)
 */
export const convertDateToUnixTimestamp = (dateString: string): number => {
  const date = new Date(dateString);
  return Math.floor(date.getTime() / 1000);
};

/**
 * Converts a Unix timestamp (seconds since epoch) to date formats.
 * @param unixTimestamp - Unix timestamp in seconds
 * @returns [datePart, timePart, fullDateTime] - All strings
 */
export const convertUnixToDateTime = (
  unixTimestamp: number
): [string, string, string] => {
  const date = new Date(unixTimestamp * 1000); // convert seconds → ms

  const day = date.getDate().toString().padStart(2, "0");
  const month = date.toLocaleString("default", { month: "short" });
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");

  const datePart = `${day}-${month}-${year}`;
  const timePart = `${hours}.${minutes}`;
  const fullDateTime = `${datePart} ${timePart}`;

  return [datePart, timePart, fullDateTime];
};


