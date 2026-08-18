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
    <div className="min-h-screen flex flex-col bg-bgDark">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 border-b border-borderDark/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-primaryEmerald/10 border border-primaryEmerald/30 text-primaryEmerald text-xs font-semibold mb-6 animate-pulse">
            <Sparkles className="w-4 h-4" />
            <span>Multi-Event Competition Management & AI Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-textMain tracking-tight max-w-4xl mx-auto leading-tight">
            Streamline Hackathons & Expos with <span className="text-primaryEmerald">AI-Assisted Evaluation</span>
          </h1>

          <p className="text-lg text-textSecondary max-w-3xl mx-auto mt-6 leading-relaxed">
            ExpoLens AI lets organizers create events, distribute unique join links, collect project submissions, perform conceptual similarity detection, and execute official judge evaluations.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <Link to="/organizer/auth">
              <Button variant="primary" size="lg" icon={ArrowRight}>
                Organizer Access Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 6-Step Workflow Features Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-textMain tracking-tight">How ExpoLens AI Works</h2>
          <p className="text-textSecondary text-sm mt-2 max-w-2xl mx-auto">
            A multi-event competition management and AI-assisted project evaluation platform
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Step 1 */}
          <Card hoverEffect className="space-y-3 border-borderDark/80">
            <div className="w-10 h-10 rounded-xl bg-primaryEmerald/15 flex items-center justify-center text-primaryEmerald font-bold text-sm">
              01
            </div>
            <h3 className="text-lg font-bold text-textMain flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primaryEmerald" />
              Create & Manage Competitions
            </h3>
            <p className="text-textSecondary text-sm leading-relaxed">
              Organizers create competitions, manage event details, edit competition parameters, and generate unique participant join links (e.g., <code className="text-accentEmerald bg-bgDark px-1.5 py-0.5 rounded text-xs font-mono">/join/slug</code>).
            </p>
          </Card>

          {/* Step 2 */}
          <Card hoverEffect className="space-y-3 border-borderDark/80">
            <div className="w-10 h-10 rounded-xl bg-accentEmerald/15 flex items-center justify-center text-accentEmerald font-bold text-sm">
              02
            </div>
            <h3 className="text-lg font-bold text-textMain flex items-center gap-2">
              <Users className="w-5 h-5 text-accentEmerald" />
              Event-Specific Participation
            </h3>
            <p className="text-textSecondary text-sm leading-relaxed">
              Participants join through a competition-specific link, register or log in securely, and maintain separate participation data for each event. Existing accounts can be reused while team names and submissions remain event-isolated.
            </p>
          </Card>

          {/* Step 3 */}
          <Card hoverEffect className="space-y-3 border-borderDark/80">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-400 font-bold text-sm">
              03
            </div>
            <h3 className="text-lg font-bold text-textMain flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Project Submission & AI Analysis
            </h3>
            <p className="text-textSecondary text-sm leading-relaxed">
              Participants submit project titles, problem statements, solutions, and project types (Software, Hardware, or Hybrid). ExpoLens AI provides structured project insights and suggested assistant scores without replacing human judges.
            </p>
          </Card>

          {/* Step 4 */}
          <Card hoverEffect className="space-y-3 border-borderDark/80">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-400 font-bold text-sm">
              04
            </div>
            <h3 className="text-lg font-bold text-textMain flex items-center gap-2">
              <Search className="w-5 h-5 text-amber-400" />
              Conceptual Similarity Detection
            </h3>
            <p className="text-textSecondary text-sm leading-relaxed">
              ExpoLens AI compares projects within the same competition to identify potentially similar project concepts. Similarity is calculated strictly from Title, Problem, and Solution (0% tech stack bias), with strict competition isolation.
            </p>
          </Card>

          {/* Step 5 */}
          <Card hoverEffect className="space-y-3 border-borderDark/80">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center text-blue-400 font-bold text-sm">
              05
            </div>
            <h3 className="text-lg font-bold text-textMain flex items-center gap-2">
              <Scale className="w-5 h-5 text-blue-400" />
              Human Evaluation & Official Ranking
            </h3>
            <p className="text-textSecondary text-sm leading-relaxed">
              Organizers review submitted projects and evaluate them using official judging criteria. Human evaluation remains the final authority, while AI scores serve as suggestions. Official rankings are calculated directly from human judge scores.
            </p>
          </Card>

          {/* Step 6 */}
          <Card hoverEffect className="space-y-3 border-borderDark/80">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400 font-bold text-sm">
              06
            </div>
            <h3 className="text-lg font-bold text-textMain flex items-center gap-2">
              <Eye className="w-5 h-5 text-emerald-400" />
              Private Results & Public Leaderboard
            </h3>
            <p className="text-textSecondary text-sm leading-relaxed">
              Participants view their own complete evaluation, judge feedback, AI analysis, and official rank. They can also view a short competition leaderboard showing other participants' rank and score without exposing private criteria or feedback.
            </p>
          </Card>
        </div>
      </section>

      {/* Security & Isolation Section */}
      <section className="py-12 bg-cardDark/40 border-t border-b border-borderDark/60">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primaryEmerald/15 border border-primaryEmerald/30 text-primaryEmerald text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>AI Analysis & Secure Data</span>
          </div>
          <h2 className="text-2xl font-extrabold text-textMain">Enterprise-Grade Security & Isolation</h2>
          <p className="text-textSecondary text-sm leading-relaxed max-w-2xl mx-auto">
            AI-powered project analysis combined with event-scoped data isolation keeps competition data secure and separated between organizers, participants, and events.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
};
