import React, { useEffect, useState } from 'react';
import { ShieldCheck, Clock, AlertCircle } from 'lucide-react';
import { apiRequest, unwrapData } from '../services/api';
import { StatusBadge } from './StatusBadge';

export function VerificationStatusCard() {
  const [status,setStatus] = useState('Loading');
  const [label,setLabel] = useState('');
  const [error,setError] = useState('');
  useEffect(() => {
    let active=true;
    apiRequest<any>('/verification/my-status',{},true).then(r=>{
      const d=unwrapData<any>(r); if(active){setStatus(d.status || 'Pending Review');setLabel(d.organization_name || d.name || '');}
    }).catch(e=>{if(active)setError(e instanceof Error?e.message:'Unable to load verification status.');});
    return ()=>{active=false;};
  },[]);
  const verified=status==='Verified';
  return <section className="bg-white border border-[#dce4ec] rounded-sm p-5 flex items-start gap-3">
    {verified?<ShieldCheck className="w-5 h-5 text-emerald-700 mt-0.5"/>:<Clock className="w-5 h-5 text-amber-600 mt-0.5"/>}
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-[#1b2638]">Account verification</h2>{!error&&<StatusBadge status={status}/>}</div>
      {label&&<p className="text-xs text-[#5e7184] mt-1">{label}</p>}
      <p className="text-sm text-[#5e7184] mt-2">{error?<span className="text-rose-700 inline-flex gap-1 items-center"><AlertCircle className="w-4 h-4"/>{error}</span>:verified?'Your account has been verified. You can access the features available to verified users.':status==='Rejected'?'Your verification was rejected. Please contact WarmthLink support for next steps.':status==='Suspended'?'Your account verification is suspended. Contact the platform administrator.':'Your account is awaiting administrator review. You will see the updated status here after the admin reviews your application.'}</p>
    </div>
  </section>;
}
