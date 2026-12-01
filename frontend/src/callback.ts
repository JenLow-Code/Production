/** Pages can canonicalize /auth/callback to /, retaining the OAuth query. */
export function isAuthCallback(href:string):boolean{
 const u=new URL(href);
 if(u.pathname!=='/'&&u.pathname!=='/auth/callback'&&u.pathname!=='/auth/callback/')return false;
 const fragment=new URLSearchParams(u.hash.slice(1));
 return u.pathname.startsWith('/auth/callback')||u.searchParams.has('code')||u.searchParams.has('error')||u.searchParams.has('error_code')||fragment.has('error');
}
