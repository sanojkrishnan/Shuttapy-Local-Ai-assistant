import {useState,useEffect} from "react";
import {conversationService} from "../../services/conversationService";
export default function ModelSelect({history}){
 const [models,setModels]=useState([]);
 useEffect(()=>{conversationService.models().then(setModels).catch(()=>setModels([]))},[]);
 return <select title="Local model for next request" aria-label="Local model" className="max-w-[42%] truncate rounded-lg bg-transparent p-1 dark:bg-slate-900" disabled={history.busy||!models.length} value={history.model||""} onChange={event=>history.setModel(event.target.value)}>
 <option disabled value="">Server default</option>
 {[...new Set([...models,history.model].filter(Boolean))].map(model=><option key={model}>{model}</option>)}</select>
}
