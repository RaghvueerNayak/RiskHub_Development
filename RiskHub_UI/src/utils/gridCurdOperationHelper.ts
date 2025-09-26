import React from "react";
import {
  addDataApiHelper,
  deleteDataApiHelper,
  editDataApiHelper,
} from "./fetchDataApiHelper";

export const gridCurdOperationHelper = async (
  dataSourceName: string,
  apiUrl: string,
  operationName: "Add" | "Edit" | "Delete",
  dataValue: any,
  primaryKeyColName: string
) => {
  console.log('gridCurdOperationHelper=>dataValue=>',dataValue);
  console.log('gridCurdOperationHelper=>primaryKeyColName=>',primaryKeyColName);
 console.log('gridCurdOperationHelper=',dataValue[primaryKeyColName]);
  switch (operationName) {
    case "Add":
      const addedData = await addDataApiHelper(apiUrl, dataValue);
      return addedData;
     
    case "Edit":
      const newMethodToCall = apiUrl + dataValue[primaryKeyColName] + "/";
      const editedData = await editDataApiHelper(newMethodToCall, dataValue);
      console.log("editedData", editedData);
      return editedData;
    
    case "Delete":
      if (Array.isArray(dataValue)) {
        const results = await Promise.all(
          dataValue.map(async (id) => {
            const methodToCall = apiUrl + id + "/";
            return await deleteDataApiHelper(methodToCall, null);
          })
        );
        return results;
      } else {
        const methodToCall = apiUrl + dataValue[primaryKeyColName] + "/";
        return await deleteDataApiHelper(methodToCall, null);
      }
    
    default:
      break;
  }
};
