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

import axios from "axios";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_FLEET_MANAGER_BACKEND_URL;

/**
 * Exchanges the stored refresh token for a fresh pair.
 *
 * Raw axios on purpose: the `api` response interceptor is what calls this, so
 * routing the refresh through `api` would mean a failed refresh triggers
 * another refresh.
 */
export const refreshSession = async (ifricdr: string) => {
    // Bounded deliberately. Every request that hit a 401 is queued behind this
    // one call, so an unbounded wait here does not fail one request — it
    // stalls the whole page with no error and no end, which reads as the app
    // having hung. Ten seconds is far longer than the round trip needs
    // (Keycloak answers in ~100ms) and short enough to fail visibly.
    const response = await axios.post(
        `${BACKEND_API_URL}/auth/refresh`,
        { ifricdr },
        { timeout: 10000 },
    );
    return response.data;
};
