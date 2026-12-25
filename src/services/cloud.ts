import { ensureAnonymousAuth } from '../lib/firebase';

let preparing: Promise<unknown> | undefined;
export async function prepareCloud() {
    preparing ??= Promise.resolve().then(() => ensureAnonymousAuth());
    try { await preparing; }
    catch (error) { preparing = undefined; throw error; }
}

const reuse = new Map<string,{expires:number,value:Promise<unknown>}>();
export function once<T>(key:string, task:()=>Promise<T>, duration=45000):Promise<T> {
    const now=Date.now();
    const hit=reuse.get(key);
    if (hit && now<hit.expires) return hit.value as Promise<T>;
    const value=task();
    reuse.set(key,{value,expires:now+duration});
    value.catch(()=>{ if(reuse.get(key)?.value===value) reuse.delete(key); });
    for(const [k,item] of reuse) if(item.expires<=now || reuse.size>120) reuse.delete(k);
    return value;
}
export function forget(prefix:string) {
    for(const k of reuse.keys()) if(k.startsWith(prefix)) reuse.delete(k);
}
