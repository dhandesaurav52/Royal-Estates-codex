import { motion } from 'motion/react';
import Header from '../components/Header';
import { Shield, Lock, Eye, UserCheck, Mail, Database } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <main className="pt-32 pb-20">
        <section className="max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">Privacy Policy</h1>
            <p className="text-gray-500 text-lg">Last updated: April 6, 2026</p>
          </motion.div>

          <div className="space-y-12">
            <div className="p-8 bg-indigo-50 rounded-[2.5rem] border border-indigo-100">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                  <Shield className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Your Privacy Matters</h2>
              </div>
              <p className="text-gray-700 leading-relaxed font-medium">
                At Royal Estates, we prioritize the security and privacy of our users. We collect only the necessary data required to facilitate property discovery and appointment bookings. We do not sell your personal information to third parties.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-indigo-500 mb-6">
                  <Database className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-4">Data Collection</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  We collect your profile information (name, email, role) and property preferences to personalize your experience and facilitate communication with sellers.
                </p>
              </div>

              <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-indigo-500 mb-6">
                  <UserCheck className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-4">Sharing with Sellers</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Your contact information is shared with a seller ONLY when you explicitly book an appointment or send a message regarding their property.
                </p>
              </div>

              <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-indigo-500 mb-6">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-4">Security</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  We use industry-standard encryption and secure Firebase infrastructure to protect your data from unauthorized access.
                </p>
              </div>

              <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-indigo-500 mb-6">
                  <Eye className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-4">Transparency</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  You have full control over your profile and can request data deletion at any time through our support channels.
                </p>
              </div>
            </div>

            <div className="prose prose-indigo max-w-none text-gray-600">
              <h2 className="text-2xl font-black text-gray-900 mb-6">Detailed Policy</h2>
              <p className="mb-4">
                1. <strong>Information We Collect:</strong> We collect information you provide directly to us when you create an account, list a property, or book an appointment.
              </p>
              <p className="mb-4">
                2. <strong>How We Use Your Information:</strong> We use the information to provide, maintain, and improve our services, and to communicate with you.
              </p>
              <p className="mb-4">
                3. <strong>Cookies:</strong> We use cookies to enhance your browsing experience and analyze site traffic.
              </p>
              <p className="mb-4">
                4. <strong>Third-Party Services:</strong> We use Firebase for authentication and database services. Their privacy policies also apply to your use of our platform.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
