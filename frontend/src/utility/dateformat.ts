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

type InputDate = string | number | Date | null | undefined;
  export const toDate = (input: InputDate): Date | null => {
      if (input == null) return null;
  
      if (input instanceof Date) {
        return Number.isFinite(input.getTime()) ? input : null;
      }
  
      if (typeof input === 'number') {
        // accept seconds or milliseconds
        const ms = input < 1e12 ? input * 1000 : input;
        const d = new Date(ms);
        return Number.isFinite(d.getTime()) ? d : null;
      }
  
      if (typeof input === 'string') {
        const s = input.trim();
        const d = new Date(s);
        return Number.isFinite(d.getTime()) ? d : null;
      }
  
      return null;
    };