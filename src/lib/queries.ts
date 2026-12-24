import {queryOptions} from '@tanstack/react-query';
import {discover,businessDetail,community} from './platform.functions';
export type Filters={q?:string;category?:string;city?:string;page?:number};
export const directoryOptions=(f:Filters)=>queryOptions({queryKey:['directory',f],queryFn:()=>discover({data:{q:f.q??'',category:f.category??'',city:f.city??'',page:f.page??0}}),staleTime:30000});
export const detailOptions=(id:string)=>queryOptions({queryKey:['detail',id],queryFn:()=>businessDetail({data:{id}}),staleTime:30000});
export const communityOptions=(page:number)=>queryOptions({queryKey:['community',page],queryFn:()=>community({data:{page}}),staleTime:30000});
