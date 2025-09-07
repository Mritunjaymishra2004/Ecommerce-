const API = 'http://localhost:4000/api';


export async function signup(data){
return fetch(`${API}/signup`, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)}).then(r=>r.json());
}
export async function login(data){
return fetch(`${API}/login`, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)}).then(r=>r.json());
}
export async function fetchItems(q=''){
return fetch(`${API}/items${q ? '?'+q : ''}`).then(r=>r.json());
}
export function getToken(){ return localStorage.getItem('token'); }
export function setToken(t){ if(t) localStorage.setItem('token', t); else localStorage.removeItem('token'); }
export async function getCart(){
return fetch(`${API}/cart`, { headers: { Authorization: 'Bearer ' + getToken() }}).then(r=>r.json());
}
export async function addToCart(itemId){
return fetch(`${API}/cart`, { method: 'POST', headers: { Authorization: 'Bearer ' + getToken(), 'Content-Type':'application/json' }, body: JSON.stringify({ itemId, qty:1 })}).then(r=>r.json());
}
export async function removeFromCart(itemId){
return fetch(`${API}/cart/${itemId}`, { method: 'DELETE', headers: { Authorization: 'Bearer ' + getToken() }}).then(r=>r.json());
}