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

import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BindingService } from './binding.service';
import { CreateBindingDto, UpdateBindingDto } from './dto/binding.dto';

@Controller('binding')
export class BindingController {
  constructor(private readonly bindingService: BindingService) {}

  @Post()
  create(@Body() createBindingDto: CreateBindingDto) {
    return this.bindingService.create(createBindingDto);
  }

  @Get('get-contract-details-by-binding-company/:binding_company_ifric_id/:contract_company_ifric_id/:asset_ifric_id')
  getContractDetailsByBindingCompany(@Param('binding_company_ifric_id') binding_company_ifric_id: string, @Param('contract_company_ifric_id') contract_company_ifric_id: string, @Param('asset_ifric_id') asset_ifric_id: string) {
    return this.bindingService.getContractDetailsByBindingCompany(binding_company_ifric_id, contract_company_ifric_id, asset_ifric_id);
  }
}
