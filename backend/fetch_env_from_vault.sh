#!/bin/bash
#
# Copyright (c) 2026 IndustryFusion Foundation
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#   http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.
#


APP_NAME="FleetManager"
ENV_TYPE="${ENV:-dev}"
ENV_FILE="env"


if [[ -z "$VAULT_ADDR" || -z "$VAULT_USER" || -z "$VAULT_PASS" ]]; then
  echo "Error: VAULT_ADDR, VAULT_USER, or VAULT_PASS is not set."
  exit 1
fi


VAULT_TOKEN=$(curl -s --request POST \
  --data "{\"password\": \"$VAULT_PASS\"}" \
  "$VAULT_ADDR/v1/auth/userpass/login/$VAULT_USER" | jq -r '.auth.client_token')

echo "Vault Token: $VAULT_TOKEN"


if [[ -z "$VAULT_TOKEN" || "$VAULT_TOKEN" == "null" ]]; then
  echo "Vault login failed. Check credentials."
  exit 1
fi


fetch_secrets() {
  local vault_path=$1
  local env_file=$2

  echo "Fetching secrets from $vault_path..."

  secrets_json=$(curl -s --header "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/$vault_path")


  echo "$secrets_json" | jq -r '.data.data | to_entries | map("\(.key)=\(.value)") | .[]' > "$env_file"

  echo "Stored secrets in $env_file"
}


#fetch_secrets "apps/data/$ENV_TYPE/$APP_NAME/frontend" "frontend/.$ENV_FILE"
fetch_secrets "apps/data/$ENV_TYPE/$APP_NAME/backend" ".$ENV_FILE"

echo "Secrets fetched and stored successfully."