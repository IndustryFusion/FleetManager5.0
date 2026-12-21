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

export interface FindOneAuthDto {
  email: string;
  password: string;
  product_name: string;
}

export interface FindIndexedDbAuthDto {
  token: string;
  product_name: string;
}

export interface EncryptRouteDto {
  token: string;
  // The masked refresh token (ifricdr). Optional: without it the target app
  // gets a session that cannot refresh, as before.
  refresh_token?: string;
  product_name: string;
  company_ifric_id: string;
  route: string;
}

export interface CompanyTwinDto {
    owner_company_ifric_id?: string; 
    manufacturer_ifric_id?: string;
    asset_ifric_id?: string;
}