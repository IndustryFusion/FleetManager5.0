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

import { useTranslation } from "next-i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dispatch, SetStateAction } from "react";
import "../../public/styles/add-contract.css"

interface DeleteDialogProps {
  deleteDialog: boolean;
  setDeleteDialog: Dispatch<SetStateAction<boolean>>;
  handleDelete: () => void;
  deleteItemName?: React.ReactNode;
  id: string
}

const DeleteDialog: React.FC<DeleteDialogProps> = ({
  deleteDialog,
  setDeleteDialog,
  handleDelete,
  deleteItemName,
  id
}) => {
  const { t } = useTranslation("overview");
  const header = () => <h4 className="m-0">Confirm Delete</h4>;

  const footerContent =(
    <div>
      <Button
        className="cancel-btn"
        label="Cancel"
        onClick={() => setDeleteDialog(false)}
      />
      <Button
      className="action-btn-save"
      label="Yes" onClick={() => handleDelete(id)} autoFocus />
    </div>
  );

  return (
    <>
      <Dialog
        style={{ width: "600px" }}
        visible={deleteDialog}
        onHide={() => setDeleteDialog(false)}
        header={header}
        footer={footerContent}
      >
        <div className="mb-4 mt-5">
          {deleteItemName}
        </div>
      
      </Dialog>
    </>
  );
};

export default DeleteDialog;
