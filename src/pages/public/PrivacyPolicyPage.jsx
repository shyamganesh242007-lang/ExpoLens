import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { ShieldCheck, Lock, Database, Sparkles, Server, Mail, ArrowLeft } from 'lucide-react';

export const PrivacyPolicyPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 relative overflow-hidden">
      {/* Ambient Blue Radial Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-blue-500/10 via-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center space-x-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Hero Header */}
        <div className="mb-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-3 shadow-xs">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Privacy & Security Commitments</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Last Updated: August 2026 • Version 2.4 (Multi-Tenant SaaS Standard)
          </p>
        </div>

        {/* Content Container */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8 text-slate-700 text-sm leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xs">
                1
              </span>
              <h2>Data Protection Overview</h2>
            </div>
            <p>
              ExpoLens AI ("we", "our", or "the Platform") provides an intelligent multi-event competition management, plagiarism cross-referencing, and AI-assisted project evaluation ecosystem. We prioritize absolute transparency, data integrity, and role-based access security. This Privacy Policy details how we collect, process, sandbox, and protect information when you participate in or organize events on our platform.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center text-xs">
                2
              </span>
              <h2>Organizer Data Isolation & Multi-Tenancy</h2>
            </div>
            <p>
              ExpoLens AI implements enterprise-grade multi-tenant architecture backed by PostgreSQL Row-Level Security (RLS). Every competition organizer operates inside a cryptographically isolated tenant boundary.
            </p>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <div className="flex items-center space-x-2 font-bold text-slate-900">
                <Database className="w-4 h-4 text-blue-600" />
                <span>Tenant Isolation Guarantee</span>
              </div>
              <p className="text-slate-600">
                Organizers can only view and evaluate submissions registered under their respective competitions. At no point can one organizer access or modify another institution's competition records or proprietary scoring rubrics.
              </p>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs">
                3
              </span>
              <h2>Participant Privacy & Project Submissions</h2>
            </div>
            <p>
              When participants register for an event via unique competition slug join links, we collect essential membership information (Full Name, Email Address, Affiliation/College, and optional Team Name).
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-600 text-xs pl-2">
              <li><strong>Project Data:</strong> Problem statements, technical solutions, technology stacks, GitHub repository links, and live demonstration URLs.</li>
              <li><strong>Submission Scope:</strong> Participants retain intellectual ownership over their repositories and problem formulations.</li>
              <li><strong>Visibility:</strong> Scores and judge feedback are published strictly within the competition's verified leaderboard bounds.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xs">
                4
              </span>
              <h2>AI Evaluation Data & Semantic Plagiarism Checking</h2>
            </div>
            <p>
              Our automated evaluation layer utilizes advanced large language models (Google Gemini) and vector similarity hashing to assist human judges in identifying originality, technical innovation, and conceptual overlap.
            </p>
            <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100 space-y-2 text-xs">
              <div className="flex items-center space-x-2 font-bold text-purple-900">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>AI Data Usage Safeguards</span>
              </div>
              <p className="text-slate-600">
                Project submissions analyzed by the AI assistant are processed securely via encrypted stateless API endpoints. Your submitted code and architecture descriptions are never used to train generalized third-party commercial AI models.
              </p>
            </div>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xs">
                5
              </span>
              <h2>Secure Storage & Authentication Safeguards</h2>
            </div>
            <p>
              User authentication, JWT token validation, and database operations are managed via Supabase and PostgreSQL. All communication across client portals, organizer dashboards, and super administrator telemetry is enforced via TLS 1.3 encryption.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xs">
                6
              </span>
              <h2>Contact Information & Data Inquiries</h2>
            </div>
            <p>
              If you have any questions regarding our multi-tenant data practices, privacy protections, or data subject deletion requests, please contact our administrative team:
            </p>
            <div className="flex items-center space-x-2 text-xs font-semibold text-blue-600">
              <Mail className="w-4 h-4" />
              <a href="mailto:shyamganesh242007@gmail.com" className="hover:underline">shyamganesh242007@gmail.com</a>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};
