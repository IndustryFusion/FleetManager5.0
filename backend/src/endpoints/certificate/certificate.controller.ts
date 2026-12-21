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

import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Query, UseGuards } from '@nestjs/common';
import { CertificateService } from './certificate.service';
import { CreateCompanyCertificateDto, CreateAssetCertificateDto } from './dto/create-certificate.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('certificate')
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @UseGuards(AuthGuard)
  @Post('create-company-certificate')
  async generateCompanyCertificate(@Body() data: CreateCompanyCertificateDto, @Req() req: Request) {
    try {
      return await this.certificateService.generateCompanyCertificate(data.company_ifric_id, new Date(data.expiry), data.user_email, req);
    } catch(err) {
      return { 
        success: false, 
        status: err?.response?.status,
        message: 'Failed to generate certificate',
        error: err.message
      };
    }
  }

  @UseGuards(AuthGuard)
  @Get('get-company-certificates/:company_ifric_id')
  async getCompanyCertificates(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      return await this.certificateService.getCompanyCertificates(company_ifric_id, req);
    } catch(err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get('verify-company-certificate/:company_ifric_id')
  async verifyCompanyCertificate(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      const response = await this.certificateService.verifyCompanyCertificate(company_ifric_id, req);
      return response;
    } catch(err) {
      return { 
        success: false,
        status: err?.response?.status,
        message: 'Failed to fetch certificate',
        error: err.message
      };
    }
  }

  @UseGuards(AuthGuard)
  @Post('create-asset-certificate')
  async generateAssetCertificate(@Body() data: CreateAssetCertificateDto, @Req() req: Request) {
    try {
      return await this.certificateService.generateAssetCertificate(data.company_ifric_id, data.asset_ifric_id, data.user_email, new Date(data.expiry), req);
    } catch(err) {
      return { 
        success: false, 
        status: err?.response?.status,
        message: 'Failed to generate certificate',
        error: err.message
      };
    }
  }

  @UseGuards(AuthGuard)
  @Get('get-asset-certificates') 
  async getAssetCertificates(@Query('asset_ifric_id') asset_ifric_id: string, @Query('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      return await this.certificateService.getAssetCertificates(asset_ifric_id, company_ifric_id, req);
    } catch(err) {
      return { 
        success: false, 
        status: err?.response?.status,
        message: 'Failed to fetch certificate',
        error: err.message
      };
    }
  }

  @UseGuards(AuthGuard)
  @Get('verify-asset-certificate')
  async verifyAssetCertificate(@Query('asset_ifric_id') asset_ifric_id: string, @Query('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      const response = await this.certificateService.verifyAssetCertificate(asset_ifric_id, company_ifric_id, req);
      return response;  
    } catch(err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get('verify-company-asset-certificate/:company_ifric_id/:asset_ifric_id')
  async verifyCompanyAndAssetCertificate(@Param('asset_ifric_id') asset_ifric_id: string, @Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      return await this.certificateService.verifyCompanyAndAssetCertificate(asset_ifric_id, company_ifric_id, req);
    } catch(err) {
      throw err;
    }
  }
}
