import React, { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Auth from './pages/Auth'
import Products from './pages/Products'
import Cart from './pages/Cart'
import { getToken, setToken } from './api'


export default function App(){
const [user, setUser] = useState(null);
const navigate = useNavigate();


useEffect(()=>{
const token = getToken();
if(token){
// naive decode to show user email in UI (in prod, verify with backend)
try{
const payload = JSON.parse(atob(token.split('.')[1]));
setUser({ id: payload.id, email: payload.email });
}catch(e){}
}
},[]);


function handleLogout(){
setToken(null);
setUser(null);
navigate('/auth');
}


return (
<div style={{padding:20,fontFamily:'Arial'}}>
<Header user={user} onLogout={handleLogout} />
<Routes>
<Route path="/" element={<Products />} />
<Route path="/auth" element={<Auth onAuth={setUser} />} />
<Route path="/cart" element={<Cart />} />
</Routes>
</div>
)
}


function Header({ user, onLogout }){
return (
<header style={{display:'flex',gap:20,alignItems:'center',marginBottom:20}}>
<h2><Link to="/">My Shop</Link></h2>
<nav style={{marginLeft:'auto'}}>
<Link to="/">Products</Link> | <Link to="/cart">Cart</Link> | <Link to="/auth">Login/Signup</Link>
{user && (<span style={{marginLeft:10}}>Hi {user.email} <button onClick={onLogout}>Logout</button></span>)}
</nav>
</header>
)
}