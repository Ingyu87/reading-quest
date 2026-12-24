import { ask, endpoint } from '../server/openai.mjs';
export default endpoint(async ({prompt})=>{
  if(typeof prompt!=='string'||!prompt.trim())throw Error('prompt');
  return { imageUrl: await ask(prompt,false,true) };
}, true);
