import { motion } from 'motion/react';
import Header from '../components/Header';
import { Shield, FileText, AlertCircle, Calendar, MessageSquare, UserCheck } from 'lucide-react';

export default function TermsPage() {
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
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">Terms & Conditions</h1>
            <p className="text-gray-500 text-lg">Last updated: April 6, 2026</p>
          </motion.div>

          <div className="space-y-12">
            <div className="p-8 bg-amber-50 rounded-[2.5rem] border border-amber-100">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Platform Agenda</h2>
              </div>
              <p className="text-gray-700 leading-relaxed font-medium">
                Royal Estates is strictly a property discovery and appointment booking platform. We do NOT facilitate, process, or handle any financial transactions related to the buying, selling, or renting of properties. Our service is limited to providing property information, seller contact details, and a system for booking physical property visits.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-amber-500 mb-6">
                  <UserCheck className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-4">User Responsibility</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Users are responsible for verifying the authenticity of properties and sellers during physical visits. Royal Estates provides verification badges based on submitted documents, but physical inspection is mandatory for users.
                </p>
              </div>

              <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-amber-500 mb-6">
                  <Calendar className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-4">Booking Appointments</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Booking an appointment through our platform does not guarantee a transaction. It is merely a request for a property tour. Sellers have the right to accept or decline visit requests.
                </p>
              </div>

              <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-amber-500 mb-6">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-4">Communication</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  All communications regarding property details and visits should be conducted through the platform's messaging system for safety and record-keeping purposes.
                </p>
              </div>

              <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-amber-500 mb-6">
                  <Shield className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-4">No Liability</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Royal Estates is not liable for any disputes, losses, or damages arising from interactions between buyers and sellers outside of the platform's discovery features.
                </p>
              </div>
            </div>

            <div className="prose prose-amber max-w-none text-gray-600">
              <h2 className="text-2xl font-black text-gray-900 mb-6">Detailed Terms</h2>
              <p className="mb-4">
                1. <strong>Acceptance of Terms:</strong> By accessing Royal Estates, you agree to these terms.
              </p>
              <p className="mb-4">
                2. <strong>Listing Accuracy:</strong> While we verify sellers, the accuracy of property details (area, price, images) is the responsibility of the listing seller.
              </p>
              <p className="mb-4">
                3. <strong>Prohibited Conduct:</strong> Users must not use the platform for any illegal activities, including fraudulent listings or harassment.
              </p>
              <p className="mb-4">
                4. <strong>Data Privacy:</strong> Your data is handled according to our Privacy Policy. We share your contact info with sellers only when you book an appointment or send a message.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
