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

import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Query } from '@nestjs/common';
import { Request } from 'express';
import { ConsumerService } from './consumer.service';

@Controller('consumer')
export class ConsumerController {
  constructor(private readonly consumerService: ConsumerService) {}

  @Get('get-consumer-bindings/:consumerId')
  async getConsumerBindings(@Param('consumerId') consumerId: string, @Req() req: Request) {
    try {
      return await this.consumerService.getConsumerBindings(consumerId, req);
    } catch(err) {
      throw err;
    }
  }

  @Get('consume-data-from-dataroom/:producerId/:bindingId/:assetId')
  async consumeDataFromDataroom(@Param('producerId') producerId: string, @Param('bindingId') bindingId: string, @Param('assetId') assetId: string, @Query('fromTimestamp') fromTimestamp: string, @Query('toTimestamp') toTimestamp: string, @Req() req: Request) {  
    try {
      return await this.consumerService.consumeDataFromDataroom(producerId, bindingId, assetId, fromTimestamp, toTimestamp, req);
    } catch(err) {
      throw err;
    }
  }
  
}
