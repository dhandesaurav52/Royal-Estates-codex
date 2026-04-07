import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { LayoutDashboard, Home, Megaphone, UserCheck, TrendingUp, Users, Building2, ShieldCheck } from 'lucide-react';

export default function AdminOverview() {
  const [stats, setStats] = useState({
    sections: 0,
    ads: 0,
    sellers: 0,
    pendingSellers: 0,
    activeSections: 0,
    buyers: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const sectionsSnap = await getDocs(collection(db, 'homepage_sections'));
        const adsSnap = await getDocs(collection(db, 'ads'));
        const usersSnap = await getDocs(collection(db, 'users'));

        const allUsers = usersSnap.docs.map(d => d.data());
        const allSellers = allUsers.filter(u => u.role === 'seller');
        const allBuyers = allUsers.filter(u => u.role === 'user');

        setStats({
          sections: sectionsSnap.size,
          ads: adsSnap.size,
          sellers: allSellers.filter(u => u.isVerifiedSeller).length,
          pendingSellers: allSellers.filter(u => !u.isVerifiedSeller).length,
          activeSections: sectionsSnap.docs.filter(d => d.data().isActive).length,
          buyers: allBuyers.length
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'multiple collections');
      }
    };

    fetchData();
  }, []);

  const cards = [
    { name: 'Total Sections', value: stats.sections, icon: Home, color: 'bg-blue-500' },
    { name: 'Active Ads', value: stats.ads, icon: Megaphone, color: 'bg-amber-500' },
    { name: 'Verified Sellers', value: stats.sellers, icon: ShieldCheck, color: 'bg-green-500' },
    { name: 'Pending Verifications', value: stats.pendingSellers, icon: UserCheck, color: 'bg-purple-500' },
    { name: 'Total Buyers', value: stats.buyers, icon: Users, color: 'bg-indigo-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-500">Quick summary of your platform's status.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-12">
        {cards.map((card) => (
          <div key={card.name} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`w-12 h-12 ${card.color} rounded-2xl flex items-center justify-center text-white shadow-lg shadow-${card.color.split('-')[1]}-500/20`}>
              <card.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{card.name}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Building2 className="w-5 h-5 mr-2 text-amber-500" />
            Recent Activity
          </h3>
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-2 h-2 mt-2 rounded-full bg-amber-500" />
                <div>
                  <p className="text-sm text-gray-900 font-medium">New section added to homepage</p>
                  <p className="text-xs text-gray-500">2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Users className="w-5 h-5 mr-2 text-amber-500" />
            Platform Health
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Database Connection</span>
              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded">Active</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Storage Usage</span>
              <span className="text-sm font-bold text-gray-900">12%</span>
            </div>
            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full w-[12%]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
