async function familyKey(value){
 const bytes=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',bytes.encode(value),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes.encode('cooking-gantt-charts/family26'),iterations:600000,hash:'SHA-256'},key,256)
 return Array.from(new Uint8Array(bits),v=>v.toString(16).padStart(2,'0')).join('')
}
