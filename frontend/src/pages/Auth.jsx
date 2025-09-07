import React, { useState } from 'react'
import { signup, login, setToken } from '../api'
import { useNavigate } from 'react-router-dom'


export default function Auth({ onAuth }){
const [mode, setMode] = useState('login');
const [form, setForm] = useState({ name:'', email:'', password:'' });
const navigate = useNavigate();


async function submit(){
if(mode === 'login'){
const res = await login({ email: form.email, password: form.password });
if(res.token){ setToken(res.token); onAuth && onAuth({ id:res.user.id, email:res.user.email }); navigate('/'); }
else alert(res.error || 'Login failed');
} else {
const res = await signup({ name: form.name, email: form.email, password: form.password });
if(res.token){ setToken(res.token); onAuth && onAuth({ id:res.user.id, email:res.user.email }); navigate('/'); }
else alert(res.error || 'Signup failed');
}
}


return (
<div style={{maxWidth:400}}>
<h3>{mode === 'login' ? 'Login' : 'Signup'}</h3>
{mode === 'signup' && (
<div><input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
)}
<div><input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
<div><input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></div>
<div style={{marginTop:10}}>
<button onClick={submit}>{mode === 'login' ? 'Login' : 'Signup'}</button>
<button style={{marginLeft:10}} onClick={()=>setMode(mode === 'login' ? 'signup' : 'login')}>Switch to {mode === 'login' ? 'Signup' : 'Login'}</button>
</div>
</div>
)
}