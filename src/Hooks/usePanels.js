import {useState} from "react";
function initial(){
 try{return JSON.parse(localStorage.getItem("chat.panels"))||{}}
 catch{return {}}
}
export default function usePanels(){
 const [state,setState]=useState(initial);
 function save(next){localStorage.setItem("chat.panels",JSON.stringify(next));setState(next)}
 const {left=true,right=true}=state;
 function resize(side,width){save({...state,[side+"Width"]:Math.max(224,Math.min(360,width))})}
 return {left,right,resize,toggle:side=>save({...state,[side]:!(state[side]??true)}),style:{"--left":left?(state.leftWidth||264)+"px":"0px","--right":right?(state.rightWidth||264)+"px":"0px"}}
}
