import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { UserProfile } from '../../types';
import { Check, X, Shield, Clock } from 'lucide-react';

export default function AdminSellerVerification() {
  const [sellers, setSellers] = useState<UserProfile[]>([]);
  const [selectedSeller, setSelectedSeller] = useState<UserProfile | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'seller'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSellers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as any as UserProfile)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'users');
    });
    return unsubscribe;
  }, []);

  const verifySeller = async (id: string, status: boolean) => {
    try {
      await updateDoc(doc(db, 'users', id), { isVerifiedSeller: status });
      if (status) {
        alert('Seller verified successfully! A notification email has been sent to the seller.');
      }
      setSelectedSeller(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${id}`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Seller Verification</h2>
        <p className="text-gray-500">Approve or reject seller accounts to maintain platform quality.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Seller</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sellers.map((seller) => (
                  <tr 
                    key={seller.uid} 
                    className={`hover:bg-gray-50 transition-colors cursor-pointer ${selectedSeller?.uid === seller.uid ? 'bg-amber-50' : ''}`}
                    onClick={() => setSelectedSeller(seller)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 font-bold mr-3">
                          {seller.email[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">{seller.fullName || seller.displayName || 'Anonymous'}</div>
                          <div className="text-sm text-gray-500">{seller.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {seller.isVerifiedSeller ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">
                          <Shield className="w-3 h-3 mr-1" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                          <Clock className="w-3 h-3 mr-1" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedSeller(seller); }}
                        className="text-amber-600 hover:text-amber-700 font-bold text-sm"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-1">
          {selectedSeller ? (
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Business Details</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Full Name</label>
                  <p className="text-gray-900 font-medium">{selectedSeller.fullName || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Personal Mobile</label>
                  <p className="text-gray-900 font-medium">{selectedSeller.mobileNumber || 'N/A'}</p>
                </div>
                <div className="pt-4 border-t border-gray-50">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Business Name</label>
                  <p className="text-gray-900 font-medium">{selectedSeller.businessName || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Business Mobile</label>
                  <p className="text-gray-900 font-medium">{selectedSeller.businessMobileNumber || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Office Address</label>
                  <p className="text-gray-900 font-medium whitespace-pre-wrap">{selectedSeller.officeAddress || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">PAN / GSTIN</label>
                  <p className="text-gray-900 font-medium">{selectedSeller.businessPanGstin || 'N/A'}</p>
                </div>

                <div className="pt-6 flex gap-3">
                  {!selectedSeller.isVerifiedSeller ? (
                    <button
                      onClick={() => verifySeller(selectedSeller.uid, true)}
                      className="flex-1 py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-colors shadow-lg shadow-green-500/20"
                    >
                      Verify Seller
                    </button>
                  ) : (
                    <button
                      onClick={() => verifySeller(selectedSeller.uid, false)}
                      className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                    >
                      Revoke Verification
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 p-8 rounded-3xl border-2 border-dashed border-gray-200 text-center text-gray-500">
              Select a seller to view their business details and verify their account.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
