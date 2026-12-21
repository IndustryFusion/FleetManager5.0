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

export interface RegisterAuthDto {
  company_name: string;
  registration_number: number;
  company_ifric_id: string;
  address_1: string;
  address_2: string;
  country: string;
  zip: string;
  admin_name: string;
  position: string;
  email: string;
  password: string;
  company_size: string;
  company_category_id: number;
  company_category: string;
}
