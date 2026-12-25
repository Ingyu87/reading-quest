import { once, prepareCloud } from './cloud';
import { addDoc, collection, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db, hasFirebase } from '../lib/firebase';

export interface ArticleDoc {
	id: string;
	kind: '설명' | '의견';
	difficulty: '상' | '중' | '하';
	topic?: string;
	title: string;
	body: string;
	imageUrl: string;
	createdAt: number;
}

export async function saveArticle(input: Omit<ArticleDoc, 'id' | 'createdAt'>): Promise<string> {
	if(!hasFirebase||!db){
        const id='local-'+crypto.randomUUID();sessionStorage.setItem('rq:'+id,JSON.stringify({...input,id,createdAt:Date.now()}));return id;
    }
	await prepareCloud();
    const ref = await addDoc(collection(db, 'articles'), {
		...input,
		createdAt: serverTimestamp(),
	});
	return ref.id;
}

export async function getArticle(id: string): Promise<ArticleDoc | null> {
	if(id==='practice-book')return {id,kind:'설명',difficulty:'중',title:'새는 왜 전깃줄에 나란히 앉을까요?',body:'해가 저물 무렵, 참새가 전깃줄에 하나둘 모여요. 전깃줄은 사방이 트여 있어 고양이나 다른 동물이 오는지 살피기 좋아요.\n\n여러 마리가 모이면 한 마리가 위험을 알아차렸을 때 다른 새들도 몸을 피할 수 있지요. 그렇다고 서로 바싹 붙지는 않아요. 날개를 펴고 날아갈 만큼의 거리가 필요하거든요.\n\n다음에 전깃줄 위의 새를 보면 새와 새 사이에 얼마나 틈이 있는지 살펴보세요.',imageUrl:'/book.svg',createdAt:0};
    if(id.startsWith('local-'))return JSON.parse(sessionStorage.getItem('rq:'+id)||'null');
    if (!hasFirebase || !db) return null;
	if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return null;
    const database=db;
    return once('article:'+id,async()=>{
    await prepareCloud();
    const snap = await getDoc(doc(database, 'articles', id));
	if (!snap.exists()) return null;
	const data = snap.data() as any;
	return {
		id: snap.id,
		kind: data.kind,
		difficulty: data.difficulty,
		topic: data.topic,
		title: data.title,
		body: data.body,
		imageUrl: data.imageUrl,
		createdAt: Date.now(),
	};
    }, 10*60_000);
}
