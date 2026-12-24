import { Droplet } from 'lucide-react';
export default function Logo({ light=false }) { return <div className={`brand ${light?'brand-light':''}`}><span className="brand-mark"><Droplet size={22} strokeWidth={2.6}/></span><span>Paani <b>Alert</b></span></div>; }
