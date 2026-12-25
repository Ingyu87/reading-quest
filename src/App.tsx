import type { Page } from './services/questions';
import type { Question, Answer } from './types';
import React from 'react';
import { Link, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './state/AppContext';
import { addQuestion, listQuestionsByArticle, likeQuestion, addAnswer, listAnswers } from './services/questions';
import { evaluateQuestion, downloadFeedback } from './services/evaluation';
import { getArticle } from './services/articles';
import type { ReadingStage } from './types';
import GenerateArticle from './components/GenerateArticle';

function Home() {
    const { nickname, setNickname, articleId, setArticleId } = useApp();
    const [showLogin, setShowLogin] = React.useState(!nickname);
    const [articlePreview, setArticlePreview] = React.useState<{ title: string; body: string; imageUrl: string } | null>(null);
    const [loadingPreview, setLoadingPreview] = React.useState(false);
    const nav = useNavigate();
    
    if (showLogin) {
        return (
            <div className="container mx-auto max-w-6xl p-6 flex items-center justify-center min-h-screen">
                <div className="bg-white p-8 md:p-12 rounded-2xl shadow-lg border-t-8 border-amber-300 w-full max-w-5xl text-center">
                    <div className="book-open"><div className="fox-library" aria-hidden="true"/>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 leading-tight">어떤 질문이 떠올랐나요?</h1>
                    <p className="text-base md:text-lg lg:text-xl text-gray-600 mb-10 leading-relaxed">읽기 전과 읽은 뒤에 궁금했던 점을 친구들과 나눠요.</p></div>
                    <div className="reader-name space-y-8 max-w-2xl mx-auto">
                        <div>
                            <label htmlFor="nickname-input" className="block text-left text-base font-semibold text-gray-700 mb-2">어떤 별명으로 읽을까요?</label>
                            <input
                                type="text"
                                id="nickname-input"
                                value={nickname}
                                onChange={e => setNickname(e.target.value)}
                                maxLength={16} autoComplete="off" placeholder="이름 대신 별명을 써 주세요"
                                className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-300 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-xl"
                            />
                        </div>
                        <button
                            onClick={() => {
                                if (nickname.trim()) { sessionStorage.setItem('rq:nick',nickname.trim());setShowLogin(false); }
                                else alert('닉네임을 입력해주세요!');
                            }}
                            className="w-full px-8 py-4 bg-amber-500 text-white font-bold rounded-lg shadow-md hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 transition-all duration-300 text-xl"
                        >
                            활동 시작!
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-2xl p-4">
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border-t-8 border-amber-300 my-12">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">어떤 글을 읽어볼까요?</h1>
                <div className="space-y-6">
                    <div className="text-sm text-gray-600">
                        안녕하세요, <strong className="text-amber-600">{nickname}</strong>님! 👋
                    </div>
                    <div>
                        <button onClick={()=>{setArticleId('practice-book');nav('/flow/pre')}} className="w-full mb-4 text-teal-900 bg-teal-100 py-3 rounded-xl font-bold">예시 글로 혼자 읽기</button>
                        <label htmlFor="article-code" className="block text-sm font-semibold text-gray-600 mb-1">활동 코드 (선택)</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                id="article-code"
                                value={articleId}
                                onChange={e => {
                                    setArticleId(e.target.value);
                                    setArticlePreview(null);
                                }}
                                placeholder="선생님이 알려준 코드 (비워두면 새 글)"
                                className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-base"
                            />
                            {articleId && (
                                <button
                                    onClick={async () => {
                                        setLoadingPreview(true);
                                        try {
                                            const article = await getArticle(articleId);
                                            if (article) {
                                                setArticlePreview({ title: article.title, body: article.body, imageUrl: article.imageUrl });
                                            } else {
                                                alert('이 코드로 저장된 글이 없어요. 새 글을 만들어주세요.');
                                            }
                                        } catch (e: any) {
                                            alert('글을 불러오는데 실패했습니다: ' + (e?.message || '알 수 없는 오류'));
                                        } finally {
                                            setLoadingPreview(false);
                                        }
                                    }}
                                    disabled={loadingPreview}
                                    className="px-4 py-2 bg-blue-100 text-blue-700 font-semibold rounded-lg hover:bg-blue-200 transition-colors text-sm disabled:opacity-50"
                                >
                                    {loadingPreview ? '불러오는 중...' : '글 미리보기'}
                                </button>
                            )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">같은 활동에 참여하려면 모두 같은 코드를 써요.</p>
                    </div>
                    {articlePreview && (
                        <div className="bg-white p-4 rounded-xl border-2 border-amber-300 mt-4">
                            <h3 className="text-lg font-bold text-gray-800 mb-2">{articlePreview.title}</h3>
                            {articlePreview.imageUrl && (
                                <img src={articlePreview.imageUrl} alt={articlePreview.title} className="w-full rounded-lg mb-2" />
                            )}
                            <p className="text-sm text-gray-600 line-clamp-3">{articlePreview.body.substring(0, 100)}...</p>
                            <button
                                onClick={() => nav('/flow/pre')}
                                className="mt-3 w-full px-4 py-2 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 transition-colors"
                            >
                                이 글 읽기 시작하기
                            </button>
                        </div>
                    )}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className="w-full border-t border-gray-300"></div>
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-white px-3 text-lg font-medium text-gray-500">또는</span>
                        </div>
                    </div>
                    <p className="text-sm text-slate-700">활동 코드를 쓰면 별명과 질문, 답글을 같은 글을 읽는 친구들과 공유해요. 이름이나 연락처는 쓰지 마세요.</p>
                    <Link
                        to="/start"
                        className="block w-full px-6 py-3 bg-amber-500 text-white font-bold rounded-lg shadow-md hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 transition-all duration-300 text-lg text-center"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 11-8.486-4.95M19.071 16.071a5 5 0 01-4.95 8.486m-4.95-8.486l.99 1.714" />
                        </svg>
                        AI로 새 글 만들기
                    </Link>
                    <Link
                        to={articleId ? '/gallery':'/'}
                        className="block w-full px-6 py-3 bg-white text-amber-600 border-2 border-amber-500 font-bold rounded-lg shadow-md hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 transition-all duration-300 text-lg text-center"
                    >
                        다른 친구들 글 보러가기 💬
                    </Link>
                </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg my-12">
                <h3 className="text-xl font-bold text-gray-800 mb-4">📖 사용 방법</h3>
                <ol className="space-y-3 text-gray-700">
                    <li className="flex items-start">
                        <span className="inline-block bg-amber-100 text-amber-700 text-sm font-bold px-2 py-1 rounded mr-3">1</span>
                        <span>이름 대신 별명을 쓰고 선생님이 알려 준 코드를 입력해요.</span>
                    </li>
                    <li className="flex items-start">
                        <span className="inline-block bg-amber-100 text-amber-700 text-sm font-bold px-2 py-1 rounded mr-3">2</span>
                        <span>예시 글을 읽거나 주제를 정해 새 글을 만들어요.</span>
                    </li>
                    <li className="flex items-start">
                        <span className="inline-block bg-amber-100 text-amber-700 text-sm font-bold px-2 py-1 rounded mr-3">3</span>
                        <span>읽기 전→중→후 단계에서 떠오르는 질문을 적고 저장해요.</span>
                    </li>
                    <li className="flex items-start">
                        <span className="inline-block bg-amber-100 text-amber-700 text-sm font-bold px-2 py-1 rounded mr-3">4</span>
                        <span>질문 갤러리에서 친구들의 질문을 보고 답변도 남겨요.</span>
                    </li>
                </ol>
            </div>
        </div>
    );
}

function FlowLayout() {
	return (
		<div>
			<nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
				<div className="container mx-auto max-w-2xl px-4 py-3">
					<div className="flex gap-2 overflow-x-auto">
						<Link to="/" className="px-3 py-1 text-sm text-gray-600 hover:text-amber-600 whitespace-nowrap">홈</Link>
						<Link to="/flow/pre" className="px-3 py-1 text-sm text-gray-600 hover:text-amber-600 whitespace-nowrap">1️⃣ 읽기 전</Link>
						<Link to="/flow/during" className="px-3 py-1 text-sm text-gray-600 hover:text-amber-600 whitespace-nowrap">2️⃣ 읽기 중</Link>
						<Link to="/flow/post" className="px-3 py-1 text-sm text-gray-600 hover:text-amber-600 whitespace-nowrap">3️⃣ 읽기 후</Link>
						<Link to="/flow/gallery" className="px-3 py-1 text-sm text-gray-600 hover:text-amber-600 whitespace-nowrap">💬 갤러리</Link>
					</div>
				</div>
			</nav>
			<Outlet />
		</div>
	);
}

function QuestionForm({ stage }: { stage: ReadingStage }) {
    const { nickname, articleId } = useApp();
    const [text, setText] = React.useState('');
    const [saving, setSaving] = React.useState(false);
    const [evaluating, setEvaluating] = React.useState(false);
    const [feedback, setFeedback] = React.useState<string | null>(null);
    const [articleData, setArticleData] = React.useState<{ title?: string; body?: string; imageUrl?: string } | null>(null);
    const [savedQuestions, setSavedQuestions] = React.useState<Question[]>([]);
    const [moreSaved, setMoreSaved] = React.useState<Page<Question>>({items:[]});
    const [listError,setListError] = React.useState(false);
    const [loadingMore,setLoadingMore] = React.useState(false);
    const [loadingArticle, setLoadingArticle] = React.useState(true);
    const canSave = nickname && articleId && text.trim() && !saving;
    
    // sessionStorage 키 생성
    const getStorageKey = React.useCallback(() => {
        if (!articleId || !nickname) return null;
        return `question-draft-${articleId}-${stage}-${nickname}`;
    }, [articleId, stage, nickname]);
    
    React.useEffect(()=>{
        const key=getStorageKey();
        setText(key?sessionStorage.getItem(key)||'':'');
        setFeedback(null);
    },[getStorageKey]);
    function updateDraft(value:string){
        setText(value);
        const key=getStorageKey();
        if(key) {
            if(value.trim())sessionStorage.setItem(key,value);
            else sessionStorage.removeItem(key);
        }
    }

    React.useEffect(() => {
        if (articleId) {
            setLoadingArticle(true);
            getArticle(articleId).then(article => {
                if (article) {
                    setArticleData({ title: article.title, body: article.body, imageUrl: article.imageUrl });
                } else {
                    setArticleData(null);
                }
            }).catch(() => {
                setArticleData(null);
            }).finally(() => {
                setLoadingArticle(false);
            });

            let active=true;
            if(nickname) listQuestionsByArticle(articleId,nickname).then(page=>{
                if(!active)return;
                setMoreSaved(page);
                setSavedQuestions(prev=>uniqueRows([...prev,...page.items.filter(q=>q.stage===stage)]));
            }).catch(()=>{if(active)setListError(true)});
            return ()=>{active=false};
        } else {
            setLoadingArticle(false);
            setArticleData(null);
        }
    }, [articleId, stage, nickname]);
    
    const stageLabels = {
        pre: { num: '1️⃣', title: '읽기 전', hint: '제목과 그림을 보고 무슨 내용일지 짐작해 보세요.', instruction: '제목과 그림을 보고 궁금한 점을 질문으로 작성해주세요.' },
        during: { num: '2️⃣', title: '읽기 중', hint: '글의 중심 내용을 찾으며 읽어보세요.', instruction: '글을 읽으며 중심 내용이나 새롭게 알게 된 점에 대해 질문을 작성해주세요.' },
        post: { num: '3️⃣', title: '읽기 후', hint: '글 전체의 내용을 정리해 보세요.', instruction: '글을 다 읽고 전체 내용을 정리하는 질문을 작성해주세요.' },
    };
    const label = stageLabels[stage];
    
    // articleId가 없거나 글을 불러오지 못한 경우
    if (!articleId) {
        return (
            <div className="container mx-auto max-w-2xl p-4">
                <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg my-12 border-2 border-amber-300">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">⚠️ 활동 코드가 필요해요</h2>
                    <p className="text-gray-700 mb-4">글을 읽으려면 먼저 활동 코드를 입력하거나 새 글을 만들어야 해요.</p>
                    <Link to="/" className="inline-block px-6 py-3 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 transition-colors">
                        홈으로 가기
                    </Link>
                </div>
            </div>
        );
    }
    
    if (loadingArticle) {
        return (
            <div className="container mx-auto max-w-2xl p-4 flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="spinner mx-auto"></div>
                    <p className="text-lg font-semibold text-amber-700 mt-4">글을 불러오는 중...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="container mx-auto max-w-7xl p-4">
            <div className="flex flex-col lg:flex-row gap-6 my-12">
                {/* 왼쪽: 지문 영역 */}
                <div className="flex-1 lg:max-w-2xl">
                    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg sticky top-4 z-10">
                        {articleData ? (
                            <>
                                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">{articleData.title || '제목 미생성'}</h2>
                                {articleData.imageUrl && (
                                    <img 
                                        src={articleData.imageUrl} 
                                        alt={articleData.title || '글 삽화'} 
                                        className="w-full rounded-xl shadow-lg mb-6"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = `https://placehold.co/800x480/e2e8f0/94a3b8?text=${encodeURIComponent(articleData.title || '이미지')}`;
                                        }}
                                    />
                                )}
                                {articleData.body ? (
                                    <div className="prose max-w-none bg-gray-50 p-5 rounded-xl text-lg leading-relaxed whitespace-pre-wrap">
                                        {articleData.body}
                                    </div>
                                ) : (
                                    <p className="text-gray-500">본문이 없습니다.</p>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-gray-500 text-lg mb-4">⚠️ 이 활동 코드로 저장된 글이 없어요.</p>
                                <p className="text-gray-600 mb-4">홈에서 'AI로 새 글 만들기'를 눌러 글을 먼저 만들어주세요.</p>
                                <Link to="/start" className="inline-block px-6 py-3 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 transition-colors">
                                    새 글 만들기
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
                
                {/* 오른쪽: 활동 영역 */}
                <div className="flex-1 lg:max-w-md">
                    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg sticky top-4">
                        <div className="flex justify-between items-center mb-4">
                            <span className="inline-block bg-amber-100 text-amber-700 text-base font-semibold px-4 py-1 rounded-full">
                                {label.num} {label.title}
                            </span>
                            <button className="px-4 py-2 bg-amber-100 text-amber-700 font-semibold rounded-lg hover:bg-amber-200 transition-colors text-sm">
                                질문 힌트 💡
                            </button>
                        </div>
                        <div className="mb-4">
                            <p className="text-lg font-semibold text-gray-800 mb-2">{label.hint}</p>
                            <p className="text-base text-gray-600 mb-3">💬 {label.instruction}</p>
                        </div>
                        <textarea
                            value={text}
                            onChange={e => updateDraft(e.target.value)}
                            placeholder="예) 이 글은 어떤 내용을 다루고 있을까?"
                            rows={6}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-base resize-none"
                        />
                        <div className="flex gap-3 mt-6">
                            <button
                                disabled={!canSave || evaluating}
                                onClick={async () => {
                            if (!text.trim()) {
                                alert('질문을 입력해주세요!');
                                return;
                            }
                                    setSaving(true);
                                    try {
                                        const id=await addQuestion({ articleId, nickname, stage, text });
                                        setSavedQuestions(old=>uniqueRows([{id, articleId, nickname,stage,text,createdAt:Date.now(),likes:0},...old]));
                                        // 저장 성공 후 입력창 비우기 및 sessionStorage 삭제
                                        setText('');
                                        const key = getStorageKey();
                                        if (key) {
                                            sessionStorage.removeItem(key);
                                        }
                                    } catch (e: any) {
                                        alert('저장에 실패했습니다: ' + (e?.message || '알 수 없는 오류'));
                                    } finally {
                                        setSaving(false);
                                    }
                                }}
                                className="flex-1 px-6 py-3 bg-amber-500 text-white font-bold rounded-lg shadow-md hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 transition-all duration-300 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {saving ? '저장 중...' : '저장하기'}
                            </button>
                            <button
                                disabled={!text || evaluating}
                                onClick={async () => {
                                    setEvaluating(true);
                                    setFeedback(null);
                                    try {
                                        if(!confirm('질문과 읽은 글 일부를 OpenAI에 보내 의견을 받을까요? 이름과 연락처는 적지 마세요.'))return;
                                        const result = await evaluateQuestion({
                                            question: text,
                                            stage,
                                            articleTitle: articleData?.title,
                                            articleBody: articleData?.body,
                                        });
                                        setFeedback(result.feedback);
                                    } catch (e: any) {
                                        alert('평가에 실패했습니다: ' + (e?.message || '알 수 없는 오류'));
                                    } finally {
                                        setEvaluating(false);
                                    }
                                }}
                                className="px-6 py-3 bg-blue-500 text-white font-bold rounded-lg shadow-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 transition-all duration-300 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {evaluating ? '평가 중...' : '🤖 AI 평가'}
                            </button>
                        </div>
                        {feedback && (
                            <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <h4 className="text-xl font-bold text-blue-800">📝 AI 평가 피드백</h4>
                                    <button
                                        onClick={() => downloadFeedback(feedback, nickname, text, stage)}
                                        className="px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors text-sm"
                                    >
                                        💾 다운로드
                                    </button>
                                </div>
                                <div className="prose max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
                                    {feedback}
                                </div>
                            </div>
                        )}
                        
                        {/* 저장된 질문 목록 (항상 표시) */}
                        <div className="mt-8 pt-6 border-t border-gray-200">
                            <h4 className="text-lg font-bold text-gray-800 mb-4">
                                내가 작성한 질문 
                                {savedQuestions.length > 0 && <span className="text-amber-600">({savedQuestions.length}개)</span>}
                            </h4>
                            {listError && <p role="alert">저장한 질문을 불러오지 못했어요. 잠시 후 다시 열어 주세요.</p>}
                            {moreSaved.next && <button disabled={loadingMore} className="p-2 text-teal-800 underline" onClick={async()=>{
                                if(!moreSaved.next || loadingMore)return;
                                setLoadingMore(true);
                                try{
                                    const next=await moreSaved.next();
                                    setSavedQuestions(prev=>uniqueRows([...prev,...next.items.filter(q=>q.stage===stage)]));
                                    setMoreSaved(next);
                                    setListError(false);
                                }catch{setListError(true)}finally{setLoadingMore(false)}
                            }}>내 질문 더 보기</button>}
                            {savedQuestions.length > 0 ? (
                                <div className="space-y-3">
                                    {savedQuestions.map(q => (
                                        <div key={q.id} className="bg-amber-50 p-4 rounded-lg border-l-4 border-amber-500">
                                            <p className="text-gray-700 text-base">{q.text}</p>
                                            <p className="text-xs text-gray-500 mt-2">
                                                {new Date(q.createdAt).toLocaleString('ko-KR')}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                !listError && !moreSaved.next && <p className="text-gray-500 text-sm">아직 저장한 질문이 없어요.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


function uniqueRows<T extends {id:string;createdAt:number}>(rows:T[]):T[] {
    const result=new Map<string,T>();
    for(const row of rows) if(!result.has(row.id))result.set(row.id,row);
    return Array.from(result.values()).sort((a,b)=>b.createdAt-a.createdAt);
}

function Gallery() {
    const { articleId, nickname } = useApp();
    const [loading,setLoading]=React.useState(true);
    const [questions,setQuestions]=React.useState<Question[]>([]);
    const [page,setPage]=React.useState<Page<Question>>({items:[]});
    const [changing,setChanging]=React.useState(false);
    const [error,setError]=React.useState(false);
    async function refresh() {
        setError(false);
        setLoading(true);
        try {
            const result=await listQuestionsByArticle(articleId);
            setQuestions(result.items);
            setPage(result);
        }catch{setError(true);}finally{setLoading(false);}
    }
    async function showMore() {
        if (!page.next || changing) return;
        setChanging(true);
        try{
            const next=await page.next();
            setQuestions(prev=>uniqueRows([...prev,...next.items]));
            setPage(next);
        }catch{alert('다음 질문을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.')}
        finally{setChanging(false)}
    }
    async function like(id:string) {
        const key='rq:like:'+id;
        if(changing || sessionStorage.getItem(key))return;
        setChanging(true);
        try{
            await likeQuestion(id);
            setQuestions(prev=>prev.map(q=>q.id===id?{...q,likes:q.likes+1}:q));
            sessionStorage.setItem(key,'1');
        }catch{alert('공감을 남기지 못했어요. 잠시 후 다시 시도해 주세요.')}
        finally{setChanging(false)}
    }
    React.useEffect(() => { refresh(); }, [articleId]);
    if(error)return <div className="p-8 text-center">질문을 불러오지 못했어요. <button className="p-3 text-blue-800 underline" onClick={refresh}>다시 시도</button><Link to="/">처음으로</Link></div>;
    if (loading) {
        return (
            <div className="container mx-auto max-w-2xl p-4 flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="spinner mx-auto"></div>
                    <p className="text-lg font-semibold text-amber-700 mt-4">질문을 불러오는 중...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-2xl p-4">
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg my-12">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">💬 질문 갤러리</h2>
                {questions.length === 0 ? (
                    <p className="text-center text-gray-500">아직 등록된 질문이 없어요. 첫 번째 질문을 남겨보세요!</p>
                ) : (
                    <div className="space-y-6">
                        {questions.map(q => (
                            <div key={q.id} className="bg-white p-5 rounded-xl shadow-lg border-l-4 border-amber-500">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1">
                                        <p className="text-gray-500 text-xs font-semibold mb-1">
                                            {q.nickname} · {new Date(q.createdAt).toLocaleString('ko-KR')}
                                        </p>
                                        <p className="text-lg font-semibold text-gray-800">{q.text}</p>
                                        <span className="inline-block mt-2 text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded">
                                            {q.stage === 'pre' ? '읽기 전' : q.stage === 'during' ? '읽기 중' : '읽기 후'}
                                        </span>
                                    </div>
                                    <button
                                        onClick={()=>like(q.id)}
                                        aria-label={'공감 '+q.likes+'개'}
                                        disabled={changing || Boolean(sessionStorage.getItem('rq:like:'+q.id))}
                                        className="px-3 py-1 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 text-sm font-semibold"
                                    >
                                        👍 {q.likes ?? 0}
                                    </button>
                                </div>
                                <Thread questionId={q.id} nickname={nickname}/>
                            </div>
                        ))}
                        {page.next && <button disabled={changing} className="p-3 font-semibold text-teal-900 underline" onClick={showMore}>질문 더 보기</button>}
                    </div>
                )}
            </div>
        </div>
    );
}

function Thread({questionId,nickname}:{questionId:string;nickname:string}){
    const [answers,setAnswers]=React.useState<Page<Answer>>();
    const [loading,setLoading]=React.useState(false);
    async function load() {
        if(loading)return;
        setLoading(true);
        try{
            const page=answers?.next?await answers.next():await listAnswers(questionId);
            setAnswers(prev=>({items:uniqueRows([...(prev?.items||[]),...page.items]), next:page.next}));
        }catch{alert('답변을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.')}
        finally{setLoading(false)}
    }
    return <div className="mt-4 pl-4 border-l-4 border-gray-100 space-y-3">
        {answers?.items.map(a=><div key={a.id} className="bg-gray-50 p-3 rounded-lg">
            <p className="font-semibold text-sm text-amber-700">{a.nickname || '익명'}</p>
            <p className="text-gray-700 mt-1 text-base">{a.text}</p>
        </div>)}
        {answers && !answers.items.length && <p className="text-gray-500 text-sm">아직 답변이 없어요.</p>}
        {(!answers || answers.next) && <button className="py-3 text-teal-900 font-bold underline" disabled={loading} onClick={load}>
            {loading?'불러오는 중…':answers?'답변 더 보기':'답변 보기 · 답변 쓰기'}
        </button>}
        {answers && <AnswerBox questionId={questionId} nickname={nickname} onSubmitted={answer=>setAnswers(prev=>({
            items:uniqueRows([answer,...(prev?.items||[])]), next:prev?.next
        }))}/>}
    </div>
}

function AnswerBox({ questionId, onSubmitted, nickname }: { questionId: string; onSubmitted: (value:Answer) => void; nickname: string; }) {
    const [text, setText] = React.useState('');
    const [posting,setPosting]=React.useState(false);
    const can = text.trim() && nickname && !posting;
    
    // sessionStorage 키 생성
    const getStorageKey = React.useCallback(() => {
        if (!questionId || !nickname) return null;
        return `answer-draft-${questionId}-${nickname}`;
    }, [questionId, nickname]);
    
    // sessionStorage에서 작성 중인 답변 복원
    React.useEffect(() => {
        const key = getStorageKey();
        if (key) {
            const saved = sessionStorage.getItem(key);
            if (saved) {
                setText(saved);
            }
        }
    }, [questionId, nickname, getStorageKey]);
    
    // 텍스트 변경 시 sessionStorage에 자동 저장 (debounce 적용)
    React.useEffect(() => {
        const key = getStorageKey();
        if (!key) return;
        
        const timer = setTimeout(() => {
            if (text.trim()) {
                sessionStorage.setItem(key, text);
            } else {
                sessionStorage.removeItem(key);
            }
        }, 500);
        
        return () => clearTimeout(timer);
    }, [text, getStorageKey]);
    
    return (
        <div className="mt-4">
            <label className="text-sm font-semibold text-gray-600 mb-1 block">이 질문에 대한 답변 달기...</label>
            <div className="flex items-center space-x-2">
                <textarea
                    value={text}
                    onChange={e => setText(e.target.value)}
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-base resize-none"
                    rows={2}
                    placeholder="답변을 입력하세요..."
                />
                <button
                    disabled={!can}
                    onClick={async () => {
                        if(!can)return;
                        setPosting(true);
                        try {
                            const id=await addAnswer({ questionId, nickname, text });
                            const key = getStorageKey();
                            if (key) {
                                sessionStorage.removeItem(key);
                            }
                            setText('');
                            onSubmitted({id,questionId,nickname,text,createdAt:Date.now()});
                        }catch{alert('답변을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.')}
                        finally{setPosting(false)}
                    }}
                    className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    답변 등록
                </button>
            </div>
        </div>
    );
}

export default function App() {
    return (
        <AppProvider>
            <div className="max-w-3xl m-auto py-2 flex justify-between px-4 text-sm">
               <Link to="/" className="font-bold text-teal-800">질문을 모으는 책방</Link>
               <button onClick={()=>{if(confirm('이 탭의 별명과 임시 글을 지우고 끝낼까요? 이미 공유한 질문과 답글은 남아요.')){
                   for(const key of Object.keys(sessionStorage))if(/^(rq:|question-draft-|answer-draft-)/.test(key))sessionStorage.removeItem(key);
                   location.assign('/');
               }}}>활동 끝내기</button>
            </div>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/start" element={<GenerateArticle />} />
                <Route path="/flow" element={<FlowLayout />}>
                    <Route index element={<QuestionForm key="pre" stage="pre" />} />
                    <Route path="pre" element={<QuestionForm key="pre" stage="pre" />} />
                    <Route path="during" element={<QuestionForm key="during" stage="during" />} />
                    <Route path="post" element={<QuestionForm key="post" stage="post" />} />
                    <Route path="gallery" element={<Gallery />} />
                </Route>
                <Route path="/gallery" element={<Gallery />} />
            </Routes>
        </AppProvider>
    );
}


