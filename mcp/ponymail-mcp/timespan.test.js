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

// Tests for timespan.js. Run with: npm test

import { test } from "node:test";
import assert from "node:assert/strict";

import { normalizeTimespan } from "./timespan.js";

test("normalizeTimespan passes through what the server accepts", () => {
  for (const d of ["2026-11", "lte=30d", "lte=2w", "lte=12M", "gte=1y", "dfr=2026-10-01|dto=2026-10-31"]) {
    assert.equal(normalizeTimespan(d), d);
  }
});

test("normalizeTimespan joins a range with the separator the server needs", () => {
  assert.equal(normalizeTimespan("dfr=2026-10-01 dto=2026-10-31"), "dfr=2026-10-01|dto=2026-10-31");
  assert.equal(normalizeTimespan(" dfr=2026-10-01 | dto=2026-10-31 "), "dfr=2026-10-01|dto=2026-10-31");
});

test("normalizeTimespan leaves out an empty filter", () => {
  assert.equal(normalizeTimespan(undefined), undefined);
  assert.equal(normalizeTimespan(""), undefined);
});

test("normalizeTimespan rejects what the server would silently ignore", () => {
  for (const d of ["last month", "lte=30", "2026", "dfr=2026-10-01", "2026-10-01 to 2026-10-31"]) {
    assert.throws(() => normalizeTimespan(d), /Unsupported timespan/);
  }
});

test("normalizeTimespan rejects dates that do not exist", () => {
  for (const d of [
    "2026-13",
    "2026-00",
    "dfr=2026-02-31|dto=2026-03-01",
    "dfr=2026-02-28|dto=2026-02-30",
    "dfr=2026-02-29|dto=2026-03-01",
  ]) {
    assert.throws(() => normalizeTimespan(d), /Unsupported timespan/);
  }
  assert.equal(normalizeTimespan("dfr=2024-02-29|dto=2024-03-01"), "dfr=2024-02-29|dto=2024-03-01");
});

test("normalizeTimespan rejects a range whose end is before its start", () => {
  assert.throws(
    () => normalizeTimespan("dfr=2026-12-31|dto=2026-01-01"),
    /range end is before its start/
  );
});
