import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { FileText, Shield, Scale, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';

export const TermsOfServicePage = () => {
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
            <FileText className="w-4 h-4 text-blue-600" />
            <span>Legal Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Terms of Service
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Effective Date: August 2026 • Platform Terms of Use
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
              <h2>Platform Usage & Acceptance of Terms</h2>
            </div>
            <p>
              By creating an account, hosting an event, or participating in a competition on ExpoLens AI ("ExpoLens", "the Platform"), you agree to abide by these Terms of Service. If you do not agree to these terms, you must discontinue platform use immediately.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center text-xs">
                2
              </span>
              <h2>Organizer Responsibilities & Event Governance</h2>
            </div>
            <p>
              Organizers are responsible for setting transparent event rules, judging criteria, timeline constraints, and participant eligibility for competitions they host on ExpoLens.
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-600 text-xs pl-2">
              <li>Organizers must ensure that event dates, registration windows, and submission deadlines are maintained accurately.</li>
              <li>Official scores entered by assigned event judges are binding within the organizer's competition domain.</li>
              <li>Organizers must respect intellectual property rights and not misappropriate participant project submissions.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs">
                3
              </span>
              <h2>Participant Responsibilities & Project Submissions</h2>
            </div>
            <p>
              Participants agree to submit original technical projects, provide accurate descriptions of their methodology, and ensure all third-party libraries, frameworks, or hardware components are appropriately attributed.
            </p>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <div className="flex items-center space-x-2 font-bold text-slate-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Originality & Academic Integrity</span>
              </div>
              <p className="text-slate-600">
                Submissions found to have plagiarized repositories or misleading claims may be flagged by the automated AI similarity engine and reviewed by the event organizer for disqualification.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xs">
                4
              </span>
              <h2>AI Evaluation Disclaimer & Scoring Finality</h2>
            </div>
            <p>
              ExpoLens AI provides AI-assisted evaluations, executive summaries, strength/weakness analyses, and suggested rubric scores as informational guidance for human judges.
            </p>
            <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100 space-y-2 text-xs">
              <div className="flex items-center space-x-2 font-bold text-purple-900">
                <Scale className="w-4 h-4 text-purple-600" />
                <span>Judicial Discretion</span>
              </div>
              <p className="text-slate-600">
                AI suggested scores do not override official judge evaluations unless explicitly designated by the event organizer. The final standings published on the official leaderboard are determined by the verified judging panel.
              </p>
            </div>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xs">
                5
              </span>
              <h2>Data Ownership & Intellectual Property</h2>
            </div>
            <p>
              Participants and organizers retain all intellectual property rights over their project source code, repository content, presentation collateral, and organizational trademarks. ExpoLens AI holds no claim of ownership over user-submitted assets.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center space-x-2 text-slate-900 font-extrabold text-lg">
              <span className="w-7 h-7 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-xs">
                6
              </span>
              <h2>Platform Rules, Suspension & Termination</h2>
            </div>
            <p>
              The platform administrators reserve the right to suspend or disable accounts and competitions that engage in abusive behavior, malicious automated scraping, or severe terms violations.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};
