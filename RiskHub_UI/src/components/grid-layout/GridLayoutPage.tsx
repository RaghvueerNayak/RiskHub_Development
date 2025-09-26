import { Button, Card, CardActions, CardContent, Grid, Typography } from "@mui/material";
import React from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const ResponsiveGridLayout = WidthProvider(Responsive);
const GridLayoutPage = () => {

  const [layoutLg, setLayoutLg] = React.useState([
    { i: "1", x: 0, y: 0, w: 4, h: 1 },
    { i: "2", x: 4, y: 0, w: 4, h: 1 },
    { i: "3", x: 8, y: 0, w: 4, h: 1 },
    { i: "4", x: 0, y: 1, w: 4, h: 1 },
    { i: "5", x: 4, y: 1, w: 4, h: 1 },
    { i: "6", x: 8, y: 1, w:4, h: 1 },
  ]);
  const [layoutMd, setLayoutMd] = React.useState([
    { i: "1", x: 0, y: 0, w: 8, h: 1 },
    { i: "2", x: 0, y: 0, w: 4, h: 1 },
    { i: "3", x: 4, y: 0, w: 4, h: 1 },
    { i: "4", x: 0, y: 1, w: 4, h: 1 },
    { i: "5", x: 4, y: 1, w: 4, h: 1 },
    { i: "6", x: 0, y: 1, w:4, h: 1 },
  ]);
  const [layoutSm, setLayoutSm] = React.useState([
    { i: "1", x: 0, y: 0, w: 6, h: 1 },
    { i: "2", x: 0, y: 0, w: 3, h: 1 },
    { i: "3", x: 0, y: 0, w: 6, h: 1 },
    { i: "4", x: 0, y: 1, w: 6, h: 1 },
    { i: "5", x: 0, y: 1, w: 4, h: 1 },
    { i: "6", x: 0, y: 1, w:4, h: 1 },
  ]);
 
  const handleLayoutChange = (layout:any, layouts:any) => {
    console.log("layout - ", layout);
    console.log("layouts - ", layouts);
    //localStorage.setItem("grid-layout", JSON.stringify(layouts));
  };

  const handleBreakpointChange = (breakpoint: string) => {
    console.log("Breakpoint changed to: ", breakpoint);
  };
  return (
    <>
      <ResponsiveGridLayout
        //compactType='horizontal'
        autoSize={true}
        className="layout"
        layouts={{ lg: layoutLg, md:layoutMd, sm:layoutSm}}
         rowHeight={250} // Row height affects only spacing, not content height
        margin={[10, 10]} // Grid spacing
        breakpoints={{ lg: 1900, md: 1500, sm: 1000, xs: 100 }}
        cols={{ lg:12 , md:8, sm:6, xs:3 }}
        //width={2000}
        style={{border:"1px solid black"}}
        //isResizable
        onLayoutChange={handleLayoutChange}
        onBreakpointChange={handleBreakpointChange}
      >
        <div key="1" className="item" style={{backgroundColor:'lightgrey'}} >
          <Grid container spacing={2} sx={{ padding: 2 }}>
          {
            [...Array(1)].map( (cards, index) => (
              <Grid 
                item 
                key={index} 
                xs={12} // Full width for extra small screens
                sm={6}  // 2 cards in a row for small screens
                md={6}  // 3 cards in a row for medium screens
                lg={3}  // 6 cards in a row for large screens
              >
                <Card sx={{ width:'100%', height:'100%'}} key={index}>
                  <CardContent>
                    <Typography gutterBottom sx={{ color: 'text.secondary', fontSize: 14 }}>
                        RiskHub
                    </Typography>
                    <Typography variant="h5" component="div">
                      be nev o lent
                    </Typography>
                    <Typography sx={{ color: 'text.secondary', mb: 1.5 }}>adjective</Typography>
                    <Typography variant="body2">
                      well meaning and kindly.
                      <br />
                      {'"a benevolent smile"'}
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button size="small">Learn More</Button>
                  </CardActions>
                </Card>
              </Grid>
            ))
          }
        </Grid>
        </div>
        <div key="2" className="item" style={{backgroundColor:'lightgrey'}}>
          
        </div>
        <div key="3" className="item" style={{backgroundColor:'lightgrey'}}>
          {/* <ApexLineChart/> */}
        </div>
        <div key="4" className="item" style={{backgroundColor:'lightgrey'}}>
          {/* <Dashboard/> */}
        </div>
        <div key="5" className="item" style={{backgroundColor:'lightgrey'}}>5</div>
        <div key="6" className="item" style={{backgroundColor:'lightgrey'}}>6</div>
    
      </ResponsiveGridLayout>
    </>
  );
};

export default GridLayoutPage;
