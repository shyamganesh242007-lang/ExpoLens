import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import {
  Sparkles, Trophy, Users, ShieldCheck, Cpu, ArrowRight, Link2, CheckCircle2,
  FileText, Layers, Award, Lock, Eye, Monitor, Scale, Search
} from 'lucide-react';

export const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 border-b border-slate-200/80 bg-white">
        {/* Subtle Ambient Radial Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-blue-500/10 via-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-72 h-72 bg-blue-400/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute top-1/4 right-10 w-80 h-80 bg-cyan-400/5 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Multi-Event Competition Management & AI Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            Streamline Hackathons & Expos with{' '}
            <span className="bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#84CC16] bg-clip-text text-transparent">
              AI-Assisted Evaluation
            </span>
          </h1>

          <p className="text-lg text-slate-600 max-w-3xl mx-auto mt-6 leading-relaxed">
            ExpoLens AI lets organizers create events, distribute unique join links, collect project submissions, perform conceptual similarity detection, and execute official judge evaluations.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Link to="/organizer/login">
              <Button variant="primary" size="lg" icon={ArrowRight}>
                Organizer Access Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 6-Step Workflow Features Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-600 text-xs font-semibold mb-3">
            <span>Seamless Workflow</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">How ExpoLens AI Works</h2>
          <p className="text-slate-500 text-sm sm:text-base mt-3 max-w-2xl mx-auto">
            A multi-event competition management and AI-assisted project evaluation platform
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Step 1 */}
          <Card hoverEffect className="space-y-3.5 group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm group-hover:scale-105 transition-transform">
              01
            </div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Link2 className="w-5 h-5 text-blue-600" />
              Create & Manage Competitions
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Organizers create competitions, manage event details, edit competition parameters, and generate unique participant join links (e.g., <code className="text-blue-600 bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono border border-slate-200">/join/slug</code>).
            </p>
          </Card>

          {/* Step 2 */}
          <Card hoverEffect className="space-y-3.5 group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm group-hover:scale-105 transition-transform">
              02
            </div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Event-Specific Participation
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Participants join through a competition-specific link, register or log in securely, and maintain separate participation data for each event. Existing accounts can be reused while team names and submissions remain event-isolated.
            </p>
          </Card>

          {/* Step 3 */}
          <Card hoverEffect className="space-y-3.5 group">
            <div className="w-10 h-10 rounded-xl bg-lime-50 border border-lime-200 flex items-center justify-center text-[#84CC16] font-bold text-sm group-hover:scale-105 transition-transform">
              03
            </div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#84CC16]" />
              Project Submission & AI Analysis
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Participants submit project titles, problem statements, solutions, and project types (Software, Hardware, or Hybrid). ExpoLens AI provides structured project insights and suggested assistant scores without replacing human judges.
            </p>
          </Card>

          {/* Step 4 */}
          <Card hoverEffect className="space-y-3.5 group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm group-hover:scale-105 transition-transform">
              04
            </div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Search className="w-5 h-5 text-blue-600" />
              Conceptual Similarity Detection
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              ExpoLens AI compares projects within the same competition to identify potentially similar project concepts. Similarity is calculated strictly from Title, Problem, and Solution (0% tech stack bias), with strict competition isolation.
            </p>
          </Card>

          {/* Step 5 */}
          <Card hoverEffect className="space-y-3.5 group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm group-hover:scale-105 transition-transform">
              05
            </div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-5 h-5 text-blue-600" />
              Human Evaluation & Official Ranking
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Organizers review submitted projects and evaluate them using official judging criteria. Human evaluation remains the final authority, while AI scores serve as suggestions. Official rankings are calculated directly from human judge scores.
            </p>
          </Card>

          {/* Step 6 */}
          <Card hoverEffect className="space-y-3.5 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 font-bold text-sm group-hover:scale-105 transition-transform">
              06
            </div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Eye className="w-5 h-5 text-emerald-600" />
              Private Results & Public Leaderboard
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Participants view their own complete evaluation, judge feedback, AI analysis, and official rank. They can also view a short competition leaderboard showing other participants' rank and score without exposing private criteria or feedback.
            </p>
          </Card>
        </div>
      </section>

      {/* Security & Isolation Section */}
      <section className="py-16 bg-white border-t border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>AI Analysis & Secure Data</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Enterprise-Grade Security & Isolation</h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            AI-powered project analysis combined with event-scoped data isolation keeps competition data secure and separated between organizers, participants, and events.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
};
