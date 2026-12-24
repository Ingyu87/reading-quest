import type { VercelRequest,VercelResponse } from '@vercel/node';
export function ask(input:string,json?:boolean,image?:boolean):Promise<any>;
export function endpoint(fn:(body:any)=>Promise<any>,image?:boolean):(req:VercelRequest,res:VercelResponse)=>Promise<any>;
