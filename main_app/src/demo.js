import React from 'react';
import { DmTopControl } from '@dataman-erp/shared';
const demo = () => {
  return (
    <DmTopControl
        formName={'User Master'}
        controls={[
          { id: 1 },
          { id: 2 },
          { id: 3 },
          { id: 4 },
        ]}
      />
  );
};

export default demo;
