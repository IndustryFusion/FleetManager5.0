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

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Asset } from "@/interfaces/assetTypes";
import { fetchAssets, getAssetsAndOwnerDetails } from "@/utility/asset";
import { getAccessGroup } from "@/utility/indexed-db";

interface AssetsState {
  assets: Asset[];
  status: string;
  error: string | null;
}

const initialState: AssetsState = {
  assets: [],
  status: "idle",
  error: null,
};

export const fetchAssetsRedux = createAsyncThunk(
  "assets/fetchAssets",
  async () => {
    const company_ifric_id= await getAccessGroup()
    const assetData = await getAssetsAndOwnerDetails(company_ifric_id.company_ifric_id)
    console.log("AssetData redux",assetData)
    if(assetData) {
      return assetData || [];
    } else {
      return [];
    }
  }
);

const assetsSlice = createSlice({
  name: "assets",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssetsRedux.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchAssetsRedux.fulfilled,
        (state, action: PayloadAction<Asset[]>) => {
          state.status = "succeeded";
          state.assets = action.payload;
        }
      )
      .addCase(fetchAssetsRedux.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong";
      });
  },
});

export default assetsSlice.reducer;
