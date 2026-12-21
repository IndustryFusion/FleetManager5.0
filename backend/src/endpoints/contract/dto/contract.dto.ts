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

export class CreateContractDto {
    contract_ifric_id: string;
    contract_name: string;
    contract_type: string;
    company_ifric_id: string;
    is_DataConsumer: boolean;
    data_type: string[];
    asset_properties: string[];
    functional_topic: [];
    clause: string;
    contract_start_type: string;
    start_date_present: boolean;
    start_date: Date;
    set_fixed_end_date: boolean;
    fixed_end_date: Date;
    set_duration: boolean;
    contract_duration: string;
    no_end_date: boolean;
    contract_scope_id: string;
    mm_all_machines: boolean;
    mm_machine_types: Record<string,any>[];
    mm_machine_models: Record<string,any>[];
    machine_scope: string;
    machine_types: Record<string,any>[];
    machine_models: Record<string,any>[];
    machines_id: Record<string,any>[];
    user_email: string;
    interval: string;
}

export class UpdateContractDto {
    contract_ifric_id?: string;
    company_ifric_id?: string;
    is_DataConsumer?: boolean;
    data_type?: string[];
    asset_properties?: string[];
    functional_topic?: [];
    clause?: string;
    user_email: string;
}
