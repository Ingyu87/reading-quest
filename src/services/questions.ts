import { once, prepareCloud, forget } from './cloud';
import {
    type QueryDocumentSnapshot,
    startAfter,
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
	await prepareCloud();
    const ref = await addDoc(collection(db, QUESTIONS), {
		articleId: params.articleId,
		nickname: params.nickname,
		stage: params.stage,
		text: params.text,
		likes: 0,
		createdAt: serverTimestamp(),
	});
	forget('questions:'+params.articleId+':');
    return ref.id;
}


export interface Page<T> {
    items: T[];
    next?: () => Promise<Page<T>>;
}
export async function listQuestionsByArticle(articleId:string, mine?:string, after?:QueryDocumentSnapshot):Promise<Page<Question>> {
    if (!articleId) return {items:[]};
    if (solo(articleId)) return {items:readLocal(articleId).filter(q=>!mine||q.nickname===mine)};
    if (!hasFirebase || !db) throw Error('offline');
    const database=db;
    return once('questions:'+articleId+':'+JSON.stringify([mine,after?.id]),async()=>{
        await prepareCloud();
        const constraints = [where('articleId','==',articleId)];
        if (mine) constraints.push(where('nickname','==',mine));
        const q = query(collection(database,QUESTIONS),...constraints,...(after?[startAfter(after)]:[]),limit(50));
        const snap = await getDocs(q);
        const items: Question[] = [];
        snap.forEach(row=>{
            const data = row.data();
            if (data.articleId!==articleId || (mine && data.nickname!==mine)) return;
            items.push({id:row.id,articleId,nickname:data.nickname,stage:data.stage,text:data.text,
                likes:data.likes??0,createdAt:data.createdAt instanceof Timestamp?data.createdAt.toMillis():Date.now()});
        });
        items.sort((a,b)=>b.createdAt-a.createdAt);
        const last=snap.docs[49];
        return {items,next:last?()=>listQuestionsByArticle(articleId,mine,last):undefined};
    });
}
export async function likeQuestion(questionId: string): Promise<void> {
    if(solo(questionId)){
        const id=sessionStorage.getItem('rq:parent:'+questionId)||'';
        saveLocal(id,readLocal(id).map(q=>q.id===questionId?{...q,likes:q.likes+1}:q));return;
    }
	if (!hasFirebase || !db) throw new Error('Firebase not configured');
	await prepareCloud();
    const ref = doc(db, QUESTIONS, questionId);
	await updateDoc(ref, { likes: increment(1) });
    forget("questions:");
}

export async function addAnswer(params: {
	questionId: string;
	nickname: string;
	text: string;
}): Promise<string> {
	if(solo(params.questionId))return addLocal(params.questionId,params);
    if (!hasFirebase || !db) throw new Error('Firebase not configured');
	await prepareCloud();
    const ref = await addDoc(collection(db, QUESTIONS, params.questionId, 'answers'), {
		nickname: params.nickname,
		text: params.text,
		createdAt: serverTimestamp(),
	});
	forget('answers:'+params.questionId+':');
    return ref.id;
}

export async function listAnswers(questionId:string, after?:QueryDocumentSnapshot):Promise<Page<Answer>> {
    if (solo(questionId)) return {items:readLocal(questionId)};
    if (!hasFirebase || !db) throw Error('offline');
    const database=db;
    return once('answers:'+questionId+':'+(after?.id||''), async()=>{
        await prepareCloud();
        const q=query(collection(database,QUESTIONS,questionId,'answers'),
            orderBy('createdAt','desc'),...(after?[startAfter(after)]:[]),limit(25));
        const snap=await getDocs(q);
        const items:Answer[]=[];
        snap.forEach(row=>{
            const data=row.data();
            items.push({id:row.id,questionId,nickname:data.nickname,text:data.text,
                createdAt:data.createdAt instanceof Timestamp?data.createdAt.toMillis():Date.now()});
        });
        const last=snap.docs[24];
        return {items,next:last?()=>listAnswers(questionId,last):undefined};
    });
}
