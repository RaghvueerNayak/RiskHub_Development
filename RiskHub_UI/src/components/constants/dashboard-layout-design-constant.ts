import AlphaLayout from "../../assets/AlphaLayout.png";
import MaxcelLayout from "../../assets/MaxcelLayout.png";
import NeonLayout from "../../assets/NeonLayout.png";
import NovaLayout from "../../assets/NovaLayout.png";
import SerenityLayout from "../../assets/SerenityLayout.png";
import SuphiaLayout from "../../assets/SuphiaLayout.png";

export const templateLayout = [
    {
        layoutName: 'Maxcel Layout',
        layoutConfig: [
            { name: "Container1", xs: 12, sm: 12, md:12, lg:12, isVisible:true,  content:'Grid', type:''}, // Box 1 spans 2 rows
            { name: "Container2", xs: 12, sm: 12, md:4, lg:4, isVisible:true,  content:'Chart', type:'bar'},
            { name: "Container3", xs: 12, sm: 12, md:4, lg:4, isVisible:true,  content:'Chart', type:'area'},
            { name: "Container4", xs: 12, sm: 12, md:4, lg:4, isVisible:true,  content:'Chart', type:'line'},
        ],
        image:MaxcelLayout
    },
    {
        layoutName: 'Serenity Layout',
        layoutConfig: [
            { name: "Container1", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'pie'}, // Box 1 spans 2 rows
            { name: "Container2", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'rangeArea'},
            { name: "Container3", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'bar'},
            { name: "Container4", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'line'},
            { name: "Container5", xs: 12, sm: 12, md:12, lg:12, isVisible:true, content:'Grid', type:''},
        ],
        image:SerenityLayout
    },
    {
        layoutName: 'Alpha Layout',
        layoutConfig: [
            { name: "Container1", xs: 12, sm: 12, md:12, lg:12, isVisible:true, content:'Card', type:''}, // Box 1 spans 2 rows
            { name: "Container2", xs: 12, sm: 12, md:9, lg:9, isVisible:true, content:'Grid', type:''},
            { name: "Container3", xs: 12, sm: 12, md:3, lg:3, isVisible:true, content:'Chart', type:'pie'},
        ],
        image:AlphaLayout
    },
    {
        layoutName: 'Neon Layout',
        layoutConfig: [
            { name: "Container1", xs: 12, sm: 12, md:4, lg:4, isVisible:true, content:'Chart', type:'bar'}, // Box 1 spans 2 rows
            { name: "Container2", xs: 12, sm: 12, md:4, lg:4, isVisible:true, content:'Chart', type:'pie'},
            { name: "Container3", xs: 12, sm: 12, md:4, lg:4, isVisible:true, content:'Chart', type:'area'},
            { name: "Container4", xs: 12, sm: 12, md:12, lg:12, isVisible:true, content:'Grid', type:''},
        ],
        image:NeonLayout
    },
    {
        layoutName: 'Suphia Layout',
        layoutConfig: [
            { name: "Container1", xs: 12, sm: 12, md:12, lg:12, isVisible:true, content:'Grid', type:''}, // Box 1 spans 2 rows
            { name: "Container2", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'bar'},
            { name: "Container3", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'pie'},
            { name: "Container4", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'donut'},
            { name: "Container5", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'area'},
        ],
        image:SuphiaLayout
    },
    {
        layoutName: 'Nova Layout',
        layoutConfig: [
            { name: "Container1", xs: 12, sm: 12, md:12, lg:12, isVisible:true, content:'Card', type:''}, // Box 1 spans 2 rows
            { name: "Container2", xs: 12, sm: 12, md:4, lg:4, isVisible:true, content:'Chart', type:'bar'},
            { name: "Container3", xs: 12, sm: 12, md:4, lg:4, isVisible:true, content:'Chart', type:'pie'},
            { name: "Container4", xs: 12, sm: 12, md:4, lg:4, isVisible:true, content:'Chart', type:'area'},
            { name: "Container5", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'line'},
            { name: "Container5", xs: 12, sm: 12, md:6, lg:6, isVisible:true, content:'Chart', type:'donut'},
        ],
        image:NovaLayout
    }
];