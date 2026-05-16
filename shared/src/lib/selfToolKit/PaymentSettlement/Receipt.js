import React from 'react';
import MultiStepForm from './MultiStepForm';

const Receipt = ({balance, setBalance, amtToBeCollected}) => {
  return <MultiStepForm setBalance={setBalance} amtToBeCollected={amtToBeCollected}/>;
};

export default Receipt;
