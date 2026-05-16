import React from 'react'
import DynamicMenu from './DynamicMenu'
import { useDmContext } from '../context/DmContext';

const Demo = () => {
    const {  userMenu } = useDmContext();
    // console.log("userMenu", userMenu)
  return (
    <DynamicMenu data={userMenu}/>
  )
}

export default Demo