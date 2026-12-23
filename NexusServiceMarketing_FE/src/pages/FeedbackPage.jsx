import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function FeedbackPage() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [rating, setRating] = useState(5);
  const [accountId, setAccountId] = useState('');
  const [comments, setComments] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.get('/feedbacks').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/feedbacks', { accountId: accountId || null, rating: Number(rating), comments });
    setComments('');
    setMsg('Cảm ơn bạn đã gửi phản hồi cho Nexus!');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Phản hồi Khách hàng (Customer Feedback)</h1>
        <p className="text-sm text-slate-500">Thu thập ý kiến đánh giá chất lượng dịch vụ và thiết bị từ khách hàng</p>
      </div>

      {user?.role === 'Customer' && (
        <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3 text-sm">
          <div className="font-bold">Gửi đánh giá dịch vụ</div>
          <div className="grid sm:grid-cols-2 gap-3">
            <select value={rating} onChange={(e) => setRating(e.target.value)} className="border rounded-lg px-3 py-2">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} sao</option>)}
            </select>
            <input placeholder="Account ID liên quan (tùy chọn)" value={accountId} onChange={(e) => setAccountId(e.target.value)} className="border rounded-lg px-3 py-2 font-mono" />
          </div>
          <textarea required rows="3" placeholder="Nội dung phản hồi của bạn..." value={comments} onChange={(e) => setComments(e.target.value)} className="w-full border rounded-lg p-3" />
          {msg && <div className="text-emerald-700 font-medium">{msg}</div>}
          <button type="submit" className="px-4 py-2 rounded-lg bg-sky-600 text-white font-semibold">Gửi phản hồi</button>
        </form>
      )}

      <div className="space-y-3">
        {list.map((f) => (
          <div key={f.feedbackId} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-slate-900">
                {f.customerName} {f.accountId && <span className="font-mono text-xs text-sky-700 ml-2">({f.accountId})</span>}
              </div>
              <div className="flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: f.rating }).map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
              </div>
            </div>
            <p className="text-sm text-slate-700 mt-2">{f.comments}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
