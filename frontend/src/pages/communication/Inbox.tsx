import { useState, useEffect } from 'react';
import { Mail, Send, Inbox as InboxIcon, Check, Loader2, MessageSquarePlus } from 'lucide-react';
import api from '../../lib/api';

interface Message { id: string; subject: string; body: string; isRead: boolean; sentAt: string; sender?: { email: string }; receiver?: { email: string } }

const Inbox = () => {
  const [activeTab, setActiveTab] = useState<'INBOX' | 'SENT'>('INBOX');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [composeData, setComposeData] = useState({ receiverId: '', subject: '', body: '' });
  const [isSending, setIsSending] = useState(false);
  const [users, setUsers] = useState<{id: string; email?: string; studentProfile?: any; employeeProfile?: any}[]>([]);

  useEffect(() => {
    fetchMessages();
    if (showCompose && users.length === 0) {
      // Fetch students and use their userId for messaging
      api.get('/students').then(res => {
        const studentUsers = res.data.map((s: any) => ({
          id: s.userId,
          email: `${s.firstName} ${s.lastName}`,
        }));
        setUsers(studentUsers);
      }).catch(() => {});
    }
  }, [activeTab, showCompose]);

  const fetchMessages = async () => {
    setIsLoading(true);
    try {
      const endpoint = activeTab === 'INBOX' ? '/communication/messages/inbox' : '/communication/messages/sent';
      const res = await api.get(endpoint);
      setMessages(res.data);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const markAsRead = async (id: string, currentStatus: boolean) => {
    if (currentStatus || activeTab === 'SENT') return;
    try {
      await api.patch(`/communication/messages/${id}/read`);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, isRead: true } : m));
    } catch (err) { console.error(err); }
  };

  const sendMessage = async () => {
    if (!composeData.receiverId || !composeData.subject) return;
    setIsSending(true);
    try {
      await api.post('/communication/messages', composeData);
      setComposeData({ receiverId: '', subject: '', body: '' });
      setShowCompose(false);
      setActiveTab('SENT');
      fetchMessages();
    } catch (err) { console.error(err); }
    finally { setIsSending(false); }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Messages</h1>
          <p className="text-sm text-slate-400 mt-1">Communicate with staff, students, and parents.</p>
        </div>
        <button onClick={() => setShowCompose(!showCompose)} className="btn-primary flex items-center">
          <MessageSquarePlus className="w-4 h-4 mr-2" /> Compose
        </button>
      </div>

      {showCompose && (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-200 border-b border-slate-800 pb-2">New Message</h3>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">To (Select Student for Demo)</label>
            <select value={composeData.receiverId} onChange={e => setComposeData({...composeData, receiverId: e.target.value})} className="input-dark">
              <option value="">-- Select Recipient --</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.email}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Subject</label>
            <input value={composeData.subject} onChange={e => setComposeData({...composeData, subject: e.target.value})} className="input-dark" placeholder="Message Subject" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Message</label>
            <textarea value={composeData.body} onChange={e => setComposeData({...composeData, body: e.target.value})} className="input-dark min-h-[120px]" placeholder="Type your message..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowCompose(false)} className="btn-secondary">Cancel</button>
            <button onClick={sendMessage} disabled={isSending || !composeData.receiverId} className="btn-primary flex items-center disabled:opacity-50">
              {isSending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              {isSending ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden flex h-[600px]">
        {/* Sidebar */}
        <div className="w-48 sm:w-64 border-r border-slate-800 bg-slate-900/40 p-4 space-y-2">
          <button onClick={() => setActiveTab('INBOX')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
              activeTab === 'INBOX' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}>
            <InboxIcon className="w-4 h-4" /> Inbox
          </button>
          <button onClick={() => setActiveTab('SENT')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
              activeTab === 'SENT' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}>
            <Send className="w-4 h-4" /> Sent
          </button>
        </div>

        {/* Message List */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/40">
            <h3 className="font-semibold text-slate-200">{activeTab === 'INBOX' ? 'Inbox' : 'Sent Messages'}</h3>
            <span className="text-xs text-slate-500">{messages.length} messages</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {isLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-blue-500 animate-spin" /></div>
            ) : messages.length === 0 ? (
              <div className="text-center py-20">
                <Mail className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-sm">No messages found in {activeTab.toLowerCase()}.</p>
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} onClick={() => markAsRead(msg.id, msg.isRead)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    !msg.isRead && activeTab === 'INBOX' 
                      ? 'bg-slate-800/80 border-slate-700 shadow-lg' 
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                  }`}>
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300">
                        {activeTab === 'INBOX' ? (msg.sender?.email?.charAt(0).toUpperCase() || 'U') : (msg.receiver?.email?.charAt(0).toUpperCase() || 'U')}
                      </div>
                      <div>
                        <p className={`text-sm ${!msg.isRead && activeTab === 'INBOX' ? 'font-bold text-slate-100' : 'font-medium text-slate-300'}`}>
                          {activeTab === 'INBOX' ? msg.sender?.email : `To: ${msg.receiver?.email}`}
                        </p>
                        <p className="text-xs text-slate-500">{new Date(msg.sentAt).toLocaleString()}</p>
                      </div>
                    </div>
                    {msg.isRead && activeTab === 'INBOX' && <Check className="w-4 h-4 text-emerald-500" />}
                  </div>
                  <h4 className={`text-sm mb-1 ${!msg.isRead && activeTab === 'INBOX' ? 'font-bold text-slate-200' : 'font-medium text-slate-300'}`}>{msg.subject}</h4>
                  <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">{msg.body}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inbox;
