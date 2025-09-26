import { fetchDataApiHelper } from "./fetchDataApiHelper";

export const containerDataSourceHelper = async (contentType: string, dataSourceName: string, apiUrl: string, 
    xAxisFieldName?: string, yAxisFieldName?: string, selectedColumn?: string, selectedFieldName?: string) =>{
    if(contentType==='Chart'){
        const containerData = await fetchDataApiHelper(apiUrl);
        console.log("Chart containerDataSourceHelper",apiUrl)
        return containerData
    }
    else if(contentType==='Grid'){
        const containerData = await fetchDataApiHelper(apiUrl);
        console.log("Grid containerDataSourceHelper",apiUrl)
        return containerData;
    }

    
    else if(contentType==='Card'){
        const containerData = await fetchDataApiHelper(apiUrl);
        console.log("Card containerDataSourceHelper",apiUrl)
        console.log("containerDataSourceHelper",containerData);
        return containerData;
    }
}