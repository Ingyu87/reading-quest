import React, { createContext, useContext, useMemo, useState } from 'react';

interface AppState {
	nickname: string;
	setNickname: (v: string) => void;
	articleId: string;
	setArticleId: (v: string) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
	const [nickname, setNickname] = useState(()=>sessionStorage.getItem('rq:nick')||'');
	const [articleId, setArticleId] = useState(()=>sessionStorage.getItem('rq:article')||'');
    React.useEffect(()=>{sessionStorage.setItem('rq:article',articleId)},[articleId]);
	const value = useMemo(() => ({ nickname, setNickname, articleId, setArticleId }), [nickname, articleId]);
	return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
	const v = useContext(Ctx);
	if (!v) throw new Error('AppContext missing');
	return v;
}


