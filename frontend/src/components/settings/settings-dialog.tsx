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

import { Dialog } from "primereact/dialog";
import SettingsSidebar from "./settings-sidebar";
import "../../../public/styles/settings.css"
import ProfileContent from "./profile-content";

const SettingsDialog:React.FC<any> =({visible, setVisible})=>{
    return(
        <>
         <Dialog
        header="Details"
        visible={visible}
        style={{ width: "80vw" }}
        onHide={() => {
          if (!visible) return;
          setVisible(false);
        }}
        className="settings-dialog"
      >

        <div className="flex">
            <div className="settings-left-content">
            <SettingsSidebar />
            </div>
            <div className="settings-right-content">
            <ProfileContent
            setVisible={setVisible}
            />
            </div>
        </div>
      </Dialog>    
      </>
    )
}

export default SettingsDialog;