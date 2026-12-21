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

import React from 'react';
import { ProgressBar } from 'primereact/progressbar';
import dynamic from 'next/dynamic';
import "../../../public/styles/loading-screen.css"

const LoadingScreen = () => {
  return (
    <div className="loading-screen-container">
      <div className="loading-screen-wrapper">
        <div className="loading-screen-content">
          <ProgressBar 
            mode="indeterminate" 
            className="black-progress-bar custom-progress-bar"
          />
          <div className="loading-text-container">
            <p className="loading-title">Loading...</p>
            <p className="loading-subtitle">Please wait while we fetch your data</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default dynamic(() => Promise.resolve(LoadingScreen), {
  ssr: false
});