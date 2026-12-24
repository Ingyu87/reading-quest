import { ask, endpoint } from '../server/openai.mjs';
export default endpoint(async ({kind,difficulty,topic})=>{
  if(!['설명','의견'].includes(kind)||!['상','중','하'].includes(difficulty))throw Error('options');
  const result=await ask(`초등학교 4학년이 읽을 ${kind} 글을 다섯 문단으로 써 주세요. 난도 ${difficulty}, 주제 ${String(topic||'우리 주변의 자연').slice(0,180)}. JSON 형식 {"title":"제목","body":"본문","imagePrompt":"그림으로 보여 줄 한 장면"}`,true);
  if(!result.title||!result.body)throw Error('article');
  return {...result,imageUrl:'/book.svg'};
});
