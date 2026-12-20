'use client';
import { Wrench } from 'lucide-react';

export default function Services() {
  return (
    <div className="card" style={{ textAlign:'center', padding:'60px 24px' }}>
      <div style={{ display:'inline-flex', width:64, height:64, borderRadius:18, background:'rgba(37,99,235,0.12)', alignItems:'center', justifyContent:'center', marginBottom:16 }}>
        <Wrench size={30} color="var(--accent2)" />
      </div>
      <div style={{ fontWeight:800, fontSize:20, color:'var(--white)', marginBottom:8 }}>Home Services — Coming Soon</div>
      <div style={{ fontSize:14, color:'var(--muted)', maxWidth:440, margin:'0 auto', lineHeight:1.6 }}>
        Soon you will be able to list trusted plumbers, electricians and cleaners for your society and let residents book them here.
      </div>
    </div>
  );
}
