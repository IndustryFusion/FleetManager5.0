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

import { Dropdown } from "primereact/dropdown";
import "../../../public/styles/asset-overview.css";

type Asset = {
  company_name: string;
  type: string;
  properties?: {
    asset_manufacturer_name?: string;
  };
  asset_manufacturer_name?: string;
};

type FilterProp = {
  [key: string]: { [key: string]: boolean };
};

type DropdownWithCustomOptionsProps = {
  filterProp: FilterProp;
  setFilterProp: React.Dispatch<React.SetStateAction<FilterProp>>;
  tableData: [
    {
      owner_company_name: string;
      assetData: Asset;
    }
  ];
};

const DropdownWithCustomOptions: React.FC<DropdownWithCustomOptionsProps> = ({
  filterProp,
  setFilterProp,
  tableData,
}) => {
  // const assetTypes = Array.from(
  //   new Set<string>([...tableData].map(({ assetData }) => assetData.type))
  // ).map((item) => item?.split("/").pop() as string);

  const assetManufacturerName = Array.from(
    new Set<string>(
      tableData.map(({ assetData }) => assetData?.company_name?? "")
    )
  );

  const filterOptions = [
    {
      category: "Product Type",
      key: "type",
      // options: [...assetTypes].map((type) => ({ label: type, type })),
    },
    {
      category: "Manufacturer",
      key: "manufacturer_name",
      options: assetManufacturerName.map((manufacturer) => ({
        label: manufacturer,
        type: manufacturer,
      })),
    },
  ];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    filterKey: string
  ) => {
    // Handle checkbox change
    console.log(e.target.value);
    const { value, checked } = e.target;
    setFilterProp((prevFilters) => ({
      ...prevFilters,
      [filterKey]: { ...prevFilters[filterKey], [value]: checked },
    }));
  };

  const CustomOption: React.FC<{
    option: {
      category: string;
      key: string;
      options: { label: string; type: string }[];
    };
  }> = ({ option }) => {
    return (
      <div>
        <h4 className="filter-header">{option.category}</h4>
        <ul style={{ listStyleType: "none", padding: 0 }}>
          {option.options.map((opt, index) => (
            <li key={index}>
              <input
                type="checkbox"
                value={opt.type}
                onChange={(e) => handleChange(e, option.key)}
                checked={
                  filterProp[option.key] &&
                  filterProp[option.key][opt.type] === true
                }
              />
              <label htmlFor={opt.type} style={{ marginLeft: "0.5em" }}>
                {opt.label}
              </label>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="dropdown-container">
      <Dropdown
        value={null}
        options={filterOptions}
        optionLabel="category"
        placeholder="Filter"
        itemTemplate={(option) => <CustomOption option={option} />}
      />
    </div>
  );
};

export default DropdownWithCustomOptions;
