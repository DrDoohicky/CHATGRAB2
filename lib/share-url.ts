export function classifyPublicShareURL(value:unknown):{url:string;kind:'public-share'|'desktop-snapshot'}|null {
 if(typeof value!=='string'||value.length>3000)return null;
 try{const u=new URL(value.trim());if(u.protocol!=='https:'||!['chatgpt.com','chat.openai.com'].includes(u.hostname)||u.port||u.username||u.password)return null;
 const kind=/^\/share\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname)?'public-share':/^\/s\/cx_[a-zA-Z0-9_-]+\/?$/.test(u.pathname)?'desktop-snapshot':null;
 return kind?{url:u.origin+u.pathname,kind}:null;}catch{return null;}
}
