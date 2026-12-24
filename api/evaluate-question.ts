import { ask, endpoint } from '../server/openai.mjs';
export default endpoint(async ({question,stage,articleTitle,articleBody})=>{
    if(!question||!['pre','during','post'].includes(stage))throw Error('question');
		const stageNames: Record<string,string> = {
			pre: '읽기 전',
			during: '읽기 중',
			post: '읽기 후',
		};
		
		const prompt = `초등학교 4학년 학생이 작성한 질문을 평가하고 피드백을 제공해주세요.

**학생의 질문:**
${question}

**질문 단계:** ${stageNames[stage]}

${articleTitle ? `**글 제목:** ${articleTitle}` : ''}
${articleBody ? `**글 본문:** ${articleBody.substring(0, 500)}...` : ''}

다음 형식으로 평가 피드백을 작성해주세요:

**1. 질문의 장점**
- (질문의 좋은 점 2-3가지)

**2. 개선 제안**
- (더 나은 질문을 만들기 위한 제안 1-2가지)

**3. 평가 점수**
- 이해도: ⭐⭐⭐⭐⭐ (5점 만점)
- 창의성: ⭐⭐⭐⭐⭐ (5점 만점)
- 적절성: ⭐⭐⭐⭐⭐ (5점 만점)

**4. 격려 메시지**
- (학생을 격려하는 따뜻한 메시지)`;

    return {feedback:await ask(prompt)};
});
