import {
	Timestamp,
	addDoc,
	collection,
	doc,
	getDocs,
    where,
	increment,
	limit,
	orderBy,
	query,
	serverTimestamp,
	updateDoc,
} from 'firebase/firestore';
import { db, hasFirebase } from '../lib/firebase';
import type { Answer, Question, ReadingStage } from '../types';

const QUESTIONS = 'questions';
function solo(id:string){return id==='practice-book'||id.startsWith('local-');}
function readLocal(id:string):any[]{return JSON.parse(sessionStorage.getItem('rq:list:'+id)||'[]');}
function saveLocal(id:string,value:unknown){sessionStorage.setItem('rq:list:'+id,JSON.stringify(value));}
function addLocal(id:string,params:object){
    const entry={...params,id:'local-'+crypto.randomUUID(),createdAt:Date.now(),likes:0};
    saveLocal(id,[entry,...readLocal(id)]);sessionStorage.setItem('rq:parent:'+entry.id,id);return entry.id;
}

export async function addQuestion(params: {
	articleId: string;
	nickname: string;
	stage: ReadingStage;
	text: string;
}): Promise<string> {
	if(solo(params.articleId))return addLocal(params.articleId,params);
    if (!hasFirebase || !db) throw new Error('Firebase not configured');
	const ref = await addDoc(collection(db, QUESTIONS), {
		articleId: params.articleId,
		nickname: params.nickname,
		stage: params.stage,
		text: params.text,
		likes: 0,
		createdAt: serverTimestamp(),
	});
	return ref.id;
}

export async function listQuestionsByArticle(articleId: string): Promise<Question[]> {
	if(solo(articleId))return readLocal(articleId);
    if (!hasFirebase || !db) throw Error('offline');
	const q = query(
		collection(db, QUESTIONS),
		where('articleId','==',articleId)
	);
	const snap = await getDocs(q);
	const results: Question[] = [];
	snap.forEach(docSnap => {
		const data = docSnap.data() as any;
		if (data.articleId !== articleId) return;
		results.push({
			id: docSnap.id,
			articleId: data.articleId,
			nickname: data.nickname,
			stage: data.stage,
			text: data.text,
			likes: data.likes ?? 0,
			createdAt: (data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now()) as number,
		});
	});
	return results.sort((a,b)=>b.createdAt-a.createdAt);
}

export async function likeQuestion(questionId: string): Promise<void> {
    if(solo(questionId)){
        const id=sessionStorage.getItem('rq:parent:'+questionId)||'';
        saveLocal(id,readLocal(id).map(q=>q.id===questionId?{...q,likes:q.likes+1}:q));return;
    }
	if (!hasFirebase || !db) throw new Error('Firebase not configured');
	const ref = doc(db, QUESTIONS, questionId);
	await updateDoc(ref, { likes: increment(1) });
}

export async function addAnswer(params: {
	questionId: string;
	nickname: string;
	text: string;
}): Promise<string> {
	if(solo(params.questionId))return addLocal(params.questionId,params);
    if (!hasFirebase || !db) throw new Error('Firebase not configured');
	const ref = await addDoc(collection(db, QUESTIONS, params.questionId, 'answers'), {
		nickname: params.nickname,
		text: params.text,
		createdAt: serverTimestamp(),
	});
	return ref.id;
}

export async function listAnswers(questionId: string): Promise<Answer[]> {
	if(solo(questionId))return readLocal(questionId);
    if (!hasFirebase || !db) throw Error('offline');
	const q = query(
		collection(db, QUESTIONS, questionId, 'answers'),
		orderBy('createdAt', 'asc'),
		limit(50)
	);
	const snap = await getDocs(q);
	const results: Answer[] = [];
	snap.forEach(docSnap => {
		const data = docSnap.data() as any;
		results.push({
			id: docSnap.id,
			questionId,
			nickname: data.nickname,
			text: data.text,
			createdAt: (data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now()) as number,
		});
	});
	return results;
}


