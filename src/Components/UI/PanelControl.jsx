import {PanelLeft,PanelRight} from "lucide-react";
export default function PanelControl({side,panels}){
 const left=side==="left";
 const Icon=left?PanelLeft:PanelRight;
 const label=(panels[side]?"Collapse ":"Expand ")+(left?"history sidebar":"activity sidebar");
 return <div className={left?"hidden md:flex":"hidden xl:flex"}>
 <button className="action" title={label} aria-label={label} aria-expanded={panels[side]} onClick={()=>panels.toggle(side)}><Icon size={18}/></button>
 {panels[side]&&<div aria-hidden="true" className="absolute inset-y-0 z-10 w-1 cursor-col-resize touch-none hover:bg-violet-400" style={{[side]:0}}
 onPointerDown={event=>event.currentTarget.setPointerCapture(event.pointerId)}
 onPointerMove={event=>{if(event.currentTarget.hasPointerCapture(event.pointerId))panels.resize(side,left?event.clientX:innerWidth-event.clientX)}}/>}
 </div>
}
