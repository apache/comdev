// Licensed to the Apache Software Foundation (ASF) under one
// or more contributor license agreements.  See the NOTICE file
// distributed with this work for additional information
// regarding copyright ownership.  The ASF licenses this file
// to you under the Apache License, Version 2.0 (the
// "License"); you may not use this file except in compliance
// with the License.  You may obtain a copy of the License at
//
//   http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing,
// software distributed under the License is distributed on an
// "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
// KIND, either express or implied.  See the License for the
// specific language governing permissions and limitations
// under the License.

// Timespan filters for the `d` parameter of PonyMail's stats API. The server
// does not reject a filter that it cannot read: it silently searches the last
// 30 days. So check the filter here, where the caller can be told.

export const TIMESPAN_HELP =
  "Timespan filter: 'yyyy-mm' for a month, 'lte=Nd' for the last N days, " +
  "'gte=Nd' for older than N days (units: d, w, M for months, y), " +
  "'dfr=yyyy-mm-dd|dto=yyyy-mm-dd' for a range. Default: the last 30 days";

function isValidDate(year, month, day) {
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= days[month - 1];
}

// Returns the filter as the server expects it, or undefined when none is
// given. Throws on anything the server would ignore.
export function normalizeTimespan(timespan) {
  const value = (timespan ?? "").trim();
  if (!value) return undefined;
  if (/^(lte|gte)=\d+[dwMy]$/.test(value)) return value;
  const month = value.match(/^(\d{4})-(\d{1,2})$/);
  if (month) {
    if (!isValidDate(Number(month[1]), Number(month[2]), 1)) {
      throw new Error(`Unsupported timespan '${value}'. ${TIMESPAN_HELP}.`);
    }
    return value;
  }
  // A space between the two dates was documented here before, so accept it.
  const range = value.match(
    /^dfr=(\d{4})-(\d{1,2})-(\d{1,2})[\s|]+dto=(\d{4})-(\d{1,2})-(\d{1,2})$/
  );
  if (range) {
    const [fy, fm, fd, ty, tm, td] = range.slice(1).map(Number);
    if (!isValidDate(fy, fm, fd) || !isValidDate(ty, tm, td)) {
      throw new Error(`Unsupported timespan '${value}'. ${TIMESPAN_HELP}.`);
    }
    if (ty * 10000 + tm * 100 + td < fy * 10000 + fm * 100 + fd) {
      throw new Error(
        `Unsupported timespan '${value}': range end is before its start. ${TIMESPAN_HELP}.`
      );
    }
    return `dfr=${range[1]}-${range[2]}-${range[3]}|dto=${range[4]}-${range[5]}-${range[6]}`;
  }
  throw new Error(`Unsupported timespan '${value}'. ${TIMESPAN_HELP}.`);
}
