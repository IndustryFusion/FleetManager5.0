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
import axios from 'axios';
import { Request } from 'express';

@Injectable()
export class ConsumerService {

  private readonly ifxConnector = process.env.IFX_CONNECTOR_BACKEND_URL;

  async getConsumerBindings(consumerId: string, req: Request) {
    console.log('Consumer ID:', consumerId);

    const encodedConsumerId = encodeURIComponent(consumerId);
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        // IFXConnector requires a login and passes the token on to PDT.
        'Authorization': req.headers['authorization'],
      };
      const bindings = await axios.get(`${this.ifxConnector}/consumer/${encodedConsumerId}`, { headers: registryHeaders });
      return bindings.data;
    } catch (err) {
      throw err;
    }
  }

  async consumeDataFromDataroom(producerId: string, bindingId: string, assetId: string, fromTimestamp: string, toTimestamp: string, req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        // IFXConnector requires a login and passes the token on to PDT.
        'Authorization': req.headers['authorization'],
      };
      const data = await axios.get(`${this.ifxConnector}/consumer/consume-data-from-dataroom/${encodeURIComponent(producerId)}/${encodeURIComponent(bindingId)}/${encodeURIComponent(assetId)}?fromTimestamp=${encodeURIComponent(fromTimestamp)}&toTimestamp=${encodeURIComponent(toTimestamp)}`, { headers: registryHeaders });
      return data.data;
    } catch (err) {
      throw err;
    }
  }
}
