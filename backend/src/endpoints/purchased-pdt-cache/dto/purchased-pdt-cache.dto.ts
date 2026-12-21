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

export class CreatePurchasedPdtCacheDto {
    company_ifric_id: string;
    product_name: string;
    product_image: string[];
    type: string;
    asset_status: string;
    asset_category: string;
    brand_image: string;
    brand: string;
    creation_date: string;
    asset_cert_valid: boolean;
    asset_serial_number: string
    archived: boolean;
    production_date: string;
    isPurchased: boolean;
    isScorpioUpadted: boolean;
    isCacheUpdated: boolean;
    factory_site: string;
    shop_floor: string;
    product_line: string;
    report: [];
    meta_data: Record<string,any>
}

export class UpdatePurchasedPdtCacheDto {
    
}