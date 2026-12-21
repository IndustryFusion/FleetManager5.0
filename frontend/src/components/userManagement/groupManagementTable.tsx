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

import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useEffect, useState } from "react";

interface Group {
  group_name: string;
  access: string;
}

const GroupManagementTable = ({ userData }) => {
  const [groupData, setGroupData] = useState<Record<string, any>[]>([]);
  const productColumnsConfigs = [
    {
      header: "Group",
      columnKey: "group_name",
      field: "group_name",
    },
    {
      header: "Access to",
      columnKey: "access",
      field: "access",
    },
    {
      header:"Actions",
      body: (rowData:any)=> <i className="pi pi-ellipsis-h" style={{fontSize:"16px", cursor:"pointer", marginLeft:"20px"}}></i>
    }
  ];

  const handleUserData = async() => {
    let finalData: Group[]= [];
    if(userData.length > 0 && userData[0].product_roles.length > 0) {
      userData[0].product_roles.forEach(data => {
        let count = 0;
        userData.forEach(value => {
          if(data == value.user_role){
            count++;
          }
        });
        finalData.push({
          group_name:data,
          access:`${count} product`
        })
      });
      setGroupData(finalData);
    }
  }

  useEffect(() => {
    handleUserData()
  },[userData])
  return (
    <>
      <DataTable
        value={groupData}
        className="  "
        tableStyle={{
          width: "60%",
          overflow: "auto",
          padding: "10px",
          marginBottom: "20px"
        }}
      >
        {productColumnsConfigs.map((col) => (
          <Column key={col.columnKey} {...col} />
        ))}
      </DataTable>
    </>
  );
};

export default GroupManagementTable;
