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



export const NodeService ={
    getTreeNodesData() {
        return [
            {
                key: '0',
                label: 'My Contracts',
                data: 'My Contracts',
                icon: 'pi pi-folder',
                children:[
                    {
                        key: '0-0',
                        label: 'Predective Maintenance Contracts',
                        data: 'Predective Maintenance Contracts',
                        icon: 'pi pi-folder',
                       
                    },
                    {
                        key: '0-1',
                        label: 'Insurance Contracts',
                        data: 'Insurance Contracts',
                        icon: 'pi pi-folder',
                       
                    },
                    {
                        key: '0-2',
                        label: 'Random',
                        data: 'Random',
                        icon: 'pi pi-folder', 
                    }
                ]
            },
            {
                key: '1',
                label: 'Shared contracts',
                data: 'Shared contracts',
                icon: 'pi pi-folder',
               
            },
            {
                key: '2',
                label: 'Team contracts',
                data: 'Team contracts',
                icon: 'pi pi-folder',
               
            }
        ];
    },
    getTreeNodes() {
        return Promise.resolve(this.getTreeNodesData());
    }
}