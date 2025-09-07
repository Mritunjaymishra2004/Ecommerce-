import React, { useState, useEffect } from 'react'
import { fetchItems, addToCart, getToken } from '../api'


export default function Products(){
const [items, setItems] = useState([]);
const [filters, setFilters] = useState({ category:'', minPrice:'', maxPrice:'', search: '' });


async function load(){
const q = new URLSearchParams();
if(filters.category) q.set('category', filters.category);
if(filters.minPrice) q.set('minPrice', filters.minPrice);
if(filters.maxPrice) q.set('maxPrice', filters.maxPrice);
if(filters.search) q.set('search', filters.search);
const data = await fetchItems(q.toString());
setItems(data);
}


useEffect(()=>{ load(); }, []);


async function handleAdd(id){
if(!getToken()) return alert('Please login to add to cart');
await addToCart(id);
alert('Added');
}


return (
<div>
<h3>Products</h3>
<div style={{display:'flex',gap:10,marginBottom:10}}>
<input placeholder="Search" value={filters.search} onChange={e=>setFilters({...filters,search:e.target.value})} />
<input placeholder="Category" value={filters.category} onChange={e=>setFilters({...filters,category:e.target.value})} />
<input placeholder="Min Price" value={filters.minPrice} onChange={e=>setFilters({...filters,minPrice:e.target.value})} />
<input placeholder="Max Price" value={filters.maxPrice} onChange={e=>setFilters({...filters,maxPrice:e.target.value})} />
<button onClick={load}>Apply</button>
</div>
<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:10}}>
{items.map(it=> (
<div key={it.id} style={{border:'1px solid #ddd',padding:10}}>
<h4>{it.title}</h4>
<p>{it.description}</p>
<div>₹ {it.price}</div>
<div style={{marginTop:10}}>
<button onClick={()=>handleAdd(it.id)}>Add to cart</button>
</div>
</div>
))}
</div>
</div>
)
}