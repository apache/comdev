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

// Returns the filter as the server expects it, or undefined when none is
// given. Throws on anything the server would ignore.
export function normalizeTimespan(timespan) {
  const value = (timespan ?? "").trim();
  if (!value) return undefined;
  if (/^(lte|gte)=\d+[dwMy]$/.test(value) || /^\d{4}-\d{1,2}$/.test(value)) return value;
  // A space between the two dates was documented here before, so accept it.
  const range = value.match(/^dfr=(\d{4}-\d{1,2}-\d{1,2})[\s|]+dto=(\d{4}-\d{1,2}-\d{1,2})$/);
  if (range) return `dfr=${range[1]}|dto=${range[2]}`;
  throw new Error(`Unsupported timespan '${value}'. ${TIMESPAN_HELP}.`);
}
