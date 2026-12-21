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

import { Injectable } from '@nestjs/common';
import { HttpException, HttpStatus } from '@nestjs/common';
import { Request } from 'express';
import axios from 'axios';

@Injectable()
export class PurchasedPdtCacheService {
  private readonly ifxPlatformUrl = process.env.IFX_PLATFORM_BACKEND_URL;

  async create(company_ifric_id: string, asset_ifric_id: string, asset_cert_valid: string, req: Request) {
    try {
      const ifxHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      // The headers go in the config (third argument). They used to be passed
      // as the body, so the PDT backend never received the token.
      const response = await axios.post(`${this.ifxPlatformUrl}/purchased-pdt-cache/${encodeURIComponent(company_ifric_id)}/${encodeURIComponent(asset_ifric_id)}/${encodeURIComponent(asset_cert_valid)}`, {}, { headers: ifxHeaders });
      return response.data;
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
}
