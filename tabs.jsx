
import React, { createContext, useContext } from 'react'
const Ctx = createContext({ value:'', onValueChange:()=>{} })
export const Tabs = ({value, onValueChange, children, className=''}) => (
  <Ctx.Provider value={{value, onValueChange}}><div className={className}>{children}</div></Ctx.Provider>
)
export const TabsList = ({children, className=''}) => <div className={`tabs-list ${className}`}>{children}</div>
export const TabsTrigger = ({value, children, className=''}) => {
  const { value:cur, onValueChange } = useContext(Ctx)
  return <button className={`tabs-trigger ${className}`} data-active={cur===value} onClick={()=>onValueChange(value)}>{children}</button>
}
export const TabsContent = ({value, children}) => {
  const { value:cur } = useContext(Ctx)
  return cur===value ? <div className="mt-3">{children}</div> : null
}
