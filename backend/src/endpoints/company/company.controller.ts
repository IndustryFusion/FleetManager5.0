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

import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { CompanyService } from './company.service';
import { Request } from 'express';

@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Get('get-assets-and-owner-details/:company_ifric_id')
  getAssetsAndOwnerDetails(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.companyService.getAssetsAndOwnerDetails(company_ifric_id, req);
  }

}
