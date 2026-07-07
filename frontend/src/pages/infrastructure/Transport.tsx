import { useState, useEffect } from 'react';
import { Bus, MapPin, Plus, Loader2 } from 'lucide-react';
import api from '../../lib/api';

interface Vehicle { id: string; vehicleNumber: string; driverName: string; driverPhone: string; capacity: number }
interface Route { id: string; routeName: string; startPoint: string; endPoint: string; fare: number; vehicles: Vehicle[] }

const Transport = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddRoute, setShowAddRoute] = useState(false);
  const [newRoute, setNewRoute] = useState({ routeName: '', startPoint: '', endPoint: '', fare: 0 });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { fetchRoutes(); }, []);

  const fetchRoutes = async () => {
    try {
      const res = await api.get('/infrastructure/transport/routes');
      setRoutes(res.data);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const addRoute = async () => {
    if (!newRoute.routeName.trim()) return;
    setIsSaving(true);
    try {
      await api.post('/infrastructure/transport/routes', newRoute);
      setNewRoute({ routeName: '', startPoint: '', endPoint: '', fare: 0 });
      setShowAddRoute(false);
      fetchRoutes();
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Transport Management</h1>
          <p className="text-sm text-slate-400 mt-1">Manage bus routes and vehicle fleets.</p>
        </div>
        <button onClick={() => setShowAddRoute(!showAddRoute)} className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" /> Add Route
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400"><MapPin className="w-5 h-5" /></div>
          <div><p className="text-xs font-medium text-slate-500">Total Routes</p><p className="text-xl font-bold text-slate-100">{routes.length}</p></div>
        </div>
        <div className="glass-card p-5 rounded-xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400"><Bus className="w-5 h-5" /></div>
          <div><p className="text-xs font-medium text-slate-500">Fleet Size</p><p className="text-xl font-bold text-slate-100">{routes.reduce((s, r) => s + r.vehicles.length, 0)}</p></div>
        </div>
      </div>

      {showAddRoute && (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-200">Add New Route</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input value={newRoute.routeName} onChange={e => setNewRoute({...newRoute, routeName: e.target.value})} className="input-dark" placeholder="Route Name *" />
            <input value={newRoute.startPoint} onChange={e => setNewRoute({...newRoute, startPoint: e.target.value})} className="input-dark" placeholder="Start Point" />
            <input value={newRoute.endPoint} onChange={e => setNewRoute({...newRoute, endPoint: e.target.value})} className="input-dark" placeholder="End Point" />
            <input type="number" value={newRoute.fare} onChange={e => setNewRoute({...newRoute, fare: parseFloat(e.target.value) || 0})} className="input-dark" placeholder="Monthly Fare (₹)" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowAddRoute(false)} className="btn-secondary">Cancel</button>
            <button onClick={addRoute} disabled={isSaving} className="btn-primary flex items-center">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} {isSaving ? 'Saving...' : 'Add Route'}
            </button>
          </div>
        </div>
      )}

      {routes.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <MapPin className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No routes found. Add your first route to get started.</p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <table className="table-dark">
            <thead>
              <tr>
                <th>Route Name</th>
                <th>Start → End</th>
                <th className="text-center">Vehicles</th>
                <th className="text-right">Monthly Fare</th>
              </tr>
            </thead>
            <tbody>
              {routes.map(route => (
                <tr key={route.id}>
                  <td className="font-medium text-slate-200">{route.routeName}</td>
                  <td className="text-slate-400">{route.startPoint} → {route.endPoint}</td>
                  <td className="text-center"><span className="badge-info">{route.vehicles.length}</span></td>
                  <td className="text-right font-medium text-slate-200">₹{route.fare.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Transport;
