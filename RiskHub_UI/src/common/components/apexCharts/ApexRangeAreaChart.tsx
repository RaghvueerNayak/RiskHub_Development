import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { useTheme } from '@mui/material/styles';
import { ApexChartType, RangeAreaChartProps } from "../../types/apexChartsType";

const ApexRangeAreaChart: React.FC<RangeAreaChartProps> = (props) => {
    const {chartType, chartHeight, chartTitle, yaxisTitle, gridBtmPadding, switchTo, screenSize, batchId, date} = props;
    const theme = useTheme();

    const [chartTypeUsed, setchartTypeUsed] = useState<string>(chartType);
    const [series, setSeries] = useState(
    [
        {
            name: "Sunflower Rate",
            data:[{
                x: 'Jan',
                y: [15, 19]
                },
                {
                x: 'Feb',
                y: [11, 16]
                },
                {
                x: 'Mar',
                y: [13, 20]
                },
                {
                x: 'Apr',
                y: [18, 21]
                },
                {
                x: 'May',
                y: [13, 22]
                },
                {
                x: 'Jun',
                y: [18, 26]
                },
                {
                x: 'Jul',
                y: [21, 29]
                },
                {
                x: 'Aug',
                y: [21, 28]
                },
                {
                x: 'Sep',
                y: [17, 24]
                },
                {
                x: 'Oct',
                y: [11, 18]
                },
                {
                x: 'Nov',
                y: [6, 12]
                },
                {
                x: 'Dec',
                y: [1, 7]
                }]
        },
        {
            name: "Rose Rate",
            data:[{
                x: 'Jan',
                y: [2, 7]
                },
                {
                x: 'Feb',
                y: [4, 8]
                },
                {
                x: 'Mar',
                y: [3, 7]
                },
                {
                x: 'Apr',
                y: [7, 12]
                },
                {
                x: 'May',
                y: [5, 9]
                },
                {
                x: 'Jun',
                y: [6, 10]
                },
                {
                x: 'Jul',
                y: [3, 5]
                },
                {
                x: 'Aug',
                y: [8, 11]
                },
                {
                x: 'Sep',
                y: [7, 9]
                },
                {
                x: 'Oct',
                y: [10, 15]
                },
                {
                x: 'Nov',
                y: [10, 13]
                },
                {
                x: 'Dec',
                y: [11, 17]
                }]
        }
    ]);
    const [options, setOptions] = useState<ApexCharts.ApexOptions>({
        chart: {
            height: 350,
            //type: 'rangeArea'
        },
        stroke: {
            curve: 'monotoneCubic'
        },
        title: {
            text: chartTitle
        },
        markers: {
            hover: {
              sizeOffset: 5
            }
        },
        dataLabels: {
            enabled: false
        },
        plotOptions: {
            bar: {
              horizontal: false,
            }
        },
        yaxis: {
            // labels: {
            //   formatter: (val) => {
            //     return val + '°C'
            //   }
            // }
            title:{
                text:yaxisTitle
            }
        },
        tooltip: {
            theme: "light",
            x: {
              show: true,
            },
        },
    });

   
    return(
        <div id="chart" style={{width:"100%"}}>
            <ReactApexChart 
                options={options} 
                series={series} 
                type={chartTypeUsed as ApexChartType} 
                height={ 
                    chartHeight===100 ? 
                    ((screenSize-110)/100)*chartHeight : 
                    ((screenSize-110)/100)*(chartHeight-3)
                }
            />
        </div>
    );
}

export default ApexRangeAreaChart;