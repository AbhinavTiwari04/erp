import { useState, useEffect } from 'react';
import { BookMarked, Search, Plus, BookDown, Clock, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import api from '../../lib/api';

interface Book { id: string; title: string; author: string; category: string; isbn?: string; totalCopies: number; available: number }
interface Issue { id: string; bookId: string; studentId: string; issueDate: string; dueDate: string; status: string; fineAmount: number; book?: Book }

const Library = () => {
  const [activeTab, setActiveTab] = useState<'CATALOG' | 'ISSUES'>('CATALOG');
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddBook, setShowAddBook] = useState(false);
  const [newBook, setNewBook] = useState({ title: '', author: '', category: '', totalCopies: 1 });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { fetchBooks(); }, []);

  const fetchBooks = async () => {
    try {
      const res = await api.get('/infrastructure/library/books');
      setBooks(res.data);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const addBook = async () => {
    if (!newBook.title.trim()) return;
    setIsSaving(true);
    try {
      await api.post('/infrastructure/library/books', newBook);
      setNewBook({ title: '', author: '', category: '', totalCopies: 1 });
      setShowAddBook(false);
      fetchBooks();
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Library Management</h1>
          <p className="text-sm text-slate-400 mt-1">Manage your book catalog and track issued books.</p>
        </div>
        <button onClick={() => setShowAddBook(!showAddBook)} className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" /> Add Book
        </button>
      </div>

      {showAddBook && (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-200">Add New Book</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} className="input-dark" placeholder="Title *" />
            <input value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} className="input-dark" placeholder="Author *" />
            <input value={newBook.category} onChange={e => setNewBook({...newBook, category: e.target.value})} className="input-dark" placeholder="Category" />
            <input type="number" min={1} value={newBook.totalCopies} onChange={e => setNewBook({...newBook, totalCopies: parseInt(e.target.value) || 1})} className="input-dark" placeholder="Copies" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowAddBook(false)} className="btn-secondary">Cancel</button>
            <button onClick={addBook} disabled={isSaving} className="btn-primary flex items-center">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} {isSaving ? 'Saving...' : 'Add Book'}
            </button>
          </div>
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="text" placeholder="Search books, authors..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="input-dark pl-11" />
          </div>
          <span className="text-sm text-slate-500">{filtered.length} books</span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <BookMarked className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No books found. Add your first book to get started.</p>
          </div>
        ) : (
          <table className="table-dark">
            <thead>
              <tr>
                <th>Book Title & Author</th>
                <th>Category</th>
                <th className="text-center">Availability</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(book => (
                <tr key={book.id}>
                  <td>
                    <p className="font-medium text-slate-200">{book.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{book.author}</p>
                  </td>
                  <td><span className="badge-info">{book.category || 'General'}</span></td>
                  <td className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      {book.available > 0 ? <ShieldCheck className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-red-400" />}
                      <span className="font-medium text-slate-200">{book.available} <span className="text-slate-500">/ {book.totalCopies}</span></span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Library;
