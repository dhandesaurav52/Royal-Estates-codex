import { motion } from 'motion/react';
import Header from '../components/Header';
import { Building2, ShieldCheck, Users, Target, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <main className="pt-32 pb-20">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 mb-24">
          <div className="relative overflow-hidden bg-gray-900 rounded-[3rem] p-12 md:p-24 text-center">
            <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
              <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500 blur-[120px] rounded-full" />
              <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500 blur-[120px] rounded-full" />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative z-10"
            >
              <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 tracking-tight leading-tight">
                Redefining the <br />
                <span className="text-amber-500 text-6xl md:text-8xl">Real Estate</span> Discovery
              </h1>
              <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed">
                Royal Estates is a premier property discovery platform. We connect potential buyers with verified sellers to explore details, contact owners, and book appointments for physical property tours.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="max-w-7xl mx-auto px-4 mb-32">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="p-12 bg-amber-50 rounded-[3rem] border border-amber-100"
            >
              <div className="w-16 h-16 bg-amber-500 rounded-3xl flex items-center justify-center text-white mb-8 shadow-lg shadow-amber-500/20">
                <Target className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                To simplify the property discovery process by providing a platform built on trust, verification, and transparency. We aim to empower users to find their dream spaces, check every detail, and book physical visits with confidence.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="p-12 bg-gray-900 rounded-[3rem] border border-gray-800"
            >
              <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-gray-900 mb-8 shadow-lg shadow-white/10">
                <Users className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-6">Our Vision</h2>
              <p className="text-lg text-gray-400 leading-relaxed">
                To become the most trusted real estate discovery ecosystem, where every listing is verified, every detail is clear, and booking a property tour is as simple as a single click. We envision a world where finding a home is as joyful as living in one.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="max-w-7xl mx-auto px-4 mb-32">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Royal Estates?</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">We stand out by prioritizing quality over quantity and trust over transactions.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                title: 'Strict Verification', 
                desc: 'Every seller undergoes a manual verification process including business PAN and GSTIN checks.',
                icon: ShieldCheck
              },
              { 
                title: 'Curated Listings', 
                desc: 'We focus on high-quality, luxury, and verified properties that meet our strict standards.',
                icon: Building2
              },
              { 
                title: 'Seamless Experience', 
                desc: 'From search to closing, our platform is designed to be intuitive and user-friendly.',
                icon: CheckCircle2
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-10 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all"
              >
                <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-amber-500 mb-8">
                  <item.icon className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-7xl mx-auto px-4">
          <div className="bg-amber-500 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-white blur-[100px] rounded-full" />
            </div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative z-10"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-8 tracking-tight">
                Ready to find your dream home?
              </h2>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <Link
                  to="/properties"
                  className="px-10 py-4 bg-white text-gray-900 rounded-2xl font-bold hover:bg-gray-50 transition-all shadow-xl shadow-black/5 flex items-center gap-2"
                >
                  Explore Properties
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/login"
                  className="px-10 py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-black/20"
                >
                  Join Us Today
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
}
