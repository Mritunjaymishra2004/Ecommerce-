import React, { useState, useEffect } from 'react'
import { getCart, removeFromCart } from '../api'


export default function Cart(){
const [items, setItems] = useState([]);


async function load(){
const data = await getCart();
setItems(data || []);
}


useEffect(()=>{ load(); }, []);


async function handleRemove(itemId){
await removeFromCart(itemId);
load();
}


const total = items.reduce((s,it)=> s + (it.item ? it.item.price * it.qty : 0), 0);


return (
<div>
<h3>Your Cart</h3>
{items.length===0 && <div>Cart is empty</div>}
{items.map(ci => (
<div key={ci.itemId} style={{display:'flex',gap:10,alignItems:'center',borderBottom:'1px solid #eee',padding:8}}>
<div style={{flex:1}}>
<strong>{ci.item?.title || 'Unknown'}</strong>
<div>Qty: {ci.qty}</div>
</div>
<div>₹ {ci.item ? ci.item.price * ci.qty : 0}</div>
<div><button onClick={()=>handleRemove(ci.itemId)}>Remove</button></div>
</div>
))}
<div style={{marginTop:10}}>Total: ₹ {total}</div>
</div>
)
}