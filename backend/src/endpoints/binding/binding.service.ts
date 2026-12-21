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
import { CreateBindingDto, UpdateBindingDto } from './dto/binding.dto';
import axios from 'axios';
import { urlSegment } from '../../utils/url-segment';

@Injectable()
export class BindingService {
  private readonly contractUrl = process.env.CONTRACT_BACKEND_URL;

  async create(data: CreateBindingDto) {
    try {
      const response = await axios.post(`${this.contractUrl}/binding`, data);
      return response.data;
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getContractDetailsByBindingCompany(binding_company_ifric_id: string, contract_company_ifric_id: string, asset_ifric_id: string) {
    try {
      const response = await axios.get(`${this.contractUrl}/binding/get-contract-details-by-binding-company/${urlSegment(binding_company_ifric_id)}/${urlSegment(contract_company_ifric_id)}/${urlSegment(asset_ifric_id)}`);
      return response.data;
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
}
