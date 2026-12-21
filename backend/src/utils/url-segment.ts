//
// Copyright (c) 2026 IndustryFusion Foundation
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//   http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import { BadRequestException } from '@nestjs/common';

/**
 * A request value placed into the path or query of an upstream URL.
 *
 * Unescaped, an id such as `../x` or `a?b` changes which upstream route is
 * called, with this service's or the user's token attached (CodeQL
 * js/request-forgery). encodeURIComponent keeps the value one segment, and the
 * receiving service decodes it back to what it was. `.` and `..` are refused
 * because they stay dot-segments even when escaped. Anything else is turned
 * into text exactly as the template literal did before, so a missing id still
 * reaches the upstream as "undefined" and fails there the same way.
 */
export function urlSegment(value: unknown, field = 'id'): string {
  const text = String(value);
  if (text === '.' || text === '..') {
    throw new BadRequestException(`${field} is not a valid id`);
  }
  return encodeURIComponent(text);
}
