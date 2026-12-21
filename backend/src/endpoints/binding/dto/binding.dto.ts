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

export class CreateBindingDto {
    contract_ifric_id: string;
    company_ifric_id: string;
    is_DataProvider: boolean;
    asset_id: Record<string, any>[];
    action_status: string;
    contract_status: string;
    signed_date: Date;
    valid_till_date: Date;    
    user_email: string;
}


export class UpdateBindingDto {
    contract_ifric_id?: string;
    binding_ifric_id?: string;
    company_ifric_id?: string;
    is_DataProvider?: boolean;
    asset_id?: Record<string, any>[];
    action_status?: string;
    contract_status?: string;
    signed_date?: Date;
    valid_till_date?: Date;    
    user_email: string;
}

