// src/shared/utils/date.js
"use strict";

function isValidDate(d) {
  return d instanceof Date && Number.isFinite(d.getTime());
}

function toDate(value) {
  if (value instanceof Date) return isValidDate(value) ? value : null;
  const d = new Date(value);
  return isValidDate(d) ? d : null;
}

function toISO(value) {
  const d = toDate(value);
  return d ? d.toISOString() : null;
}

function isWithinRange(date, start, end) {
  if (!isValidDate(date) || !isValidDate(start) || !isValidDate(end))
    return false;
  const t = date.getTime();
  return t >= start.getTime() && t <= end.getTime();
}

function startOfDayUTC(date) {
  if (!isValidDate(date)) return null;
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      0,
      0,
      0,
      0,
    ),
  );
}

function endOfDayUTC(date) {
  if (!isValidDate(date)) return null;
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      23,
      59,
      59,
      999,
    ),
  );
}

module.exports = {
  isValidDate,
  toDate,
  toISO,
  isWithinRange,
  startOfDayUTC,
  endOfDayUTC,
};
