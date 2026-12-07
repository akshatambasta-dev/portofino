import React from 'react';
import { milestones } from '../../data/milestones';
import { Award, Users, Calendar, ArrowUpRight, GraduationCap } from 'lucide-react';
import { ScrollBlock, SectionDividerBlock } from '../motion/ScrollPrimitives';

interface TheProofProps {
  reducedMotion?: boolean;
}

export const TheProof: React.FC<TheProofProps> = ({ reducedMotion = false }) => {
  return (
    <section
      id="proof"
      className="relative min-h-screen py-28 px-6 sm:px-10 lg:px-16 max-w-7xl mx-auto w-full z-10"
      aria-label="Chapter 05: The Proof"
    >
      {/* Block 01: Scrubbed Chapter Divider */}
      <SectionDividerBlock
        chapter="CHAPTER 05"
        title="THE PROOF"
        subtitle="INSTITUTIONAL RECORD & HONORS"
        reducedMotion={reducedMotion}
      />

      {/* Block 02: Section Headline */}
      <ScrollBlock reducedMotion={reducedMotion} travel={40} className="max-w-3xl mb-16">
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-editorial font-normal text-[#F0EEE8] leading-tight mb-4">
          Verified evidence and leadership record.
        </h2>
        <p className="text-base sm:text-lg text-[#A9A9A9] leading-relaxed font-sans font-light">
          A track record of competitive validation, practical STEM lab instruction, and institutional student representation.
        </p>
      </ScrollBlock>

      {/* Block 03: Academic Anchor Banner */}
      <ScrollBlock
        reducedMotion={reducedMotion}
        travel={36}
        className="p-6 sm:p-8 rounded-2xl bg-[#111111]/90 border border-[#303030] mb-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-[#171717] border border-[#303030] text-[#F0EEE8]">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-[#888888] uppercase tracking-wider mb-1">
              CURRENT DEGREE PROGRAM
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-medium text-[#F0EEE8]">
              B.Sc. Artificial Intelligence
            </h3>
            <p className="text-xs sm:text-sm text-[#A9A9A9] mt-0.5 font-sans">
              Symbiosis Centre for Applied Artificial Intelligence (SAII), Symbiosis International University, Pune
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-[#A9A9A9] border-t md:border-t-0 md:border-l border-[#303030] pt-4 md:pt-0 md:pl-6">
          <div>
            <div className="text-[#F0EEE8] font-bold">STATUS: ENROLLED</div>
            <div className="text-[11px] text-[#888888]">PUNE, MAHARASHTRA</div>
          </div>
        </div>
      </ScrollBlock>

      {/* Block 04+: Individual Scroll-Animated Milestone Blocks */}
      <div className="space-y-6">
        {milestones.map((milestone, idx) => {
          const isAward = milestone.type === 'award';
          const isLeadership = milestone.type === 'leadership';

          return (
            <ScrollBlock
              key={milestone.id}
              reducedMotion={reducedMotion}
              travel={36 + (idx % 2) * 10}
              className="p-6 sm:p-8 rounded-2xl bg-[#111111]/90 border border-[#303030] hover:border-[#606060] transition-colors shadow-xl font-mono text-xs"
            >
              {/* Card Header: Badge & Date */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-[#171717] border border-[#303030] text-[#D4D0C8]">
                    {isAward ? (
                      <Award className="w-3.5 h-3.5" />
                    ) : isLeadership ? (
                      <Users className="w-3.5 h-3.5" />
                    ) : (
                      <GraduationCap className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <span className="text-[#F0EEE8] font-bold tracking-wider uppercase text-[11px] px-2.5 py-1 rounded bg-[#171717] border border-[#303030]">
                    {milestone.badge}
                  </span>
                  <span className="text-[10px] text-[#888888] uppercase hidden sm:inline">
                    {milestone.type.toUpperCase()}
                  </span>
                </div>

                <span className="text-[#888888] flex items-center gap-1.5 text-xs">
                  <Calendar className="w-3.5 h-3.5" />
                  {milestone.date}
                </span>
              </div>

              {/* Title & Organization */}
              <div className="mb-3">
                <h4 className="font-display font-medium text-xl sm:text-2xl text-[#F0EEE8] mb-1">
                  {milestone.title}
                </h4>
                <p className="text-[#888888] text-xs font-mono">
                  {milestone.organization}
                </p>
              </div>

              {/* Description */}
              <p className="text-sm text-[#A9A9A9] font-sans leading-relaxed mb-5">
                {milestone.description}
              </p>

              {/* Highlights */}
              <div className="pt-3 border-t border-[#262626] flex flex-wrap gap-2">
                {milestone.highlights.map((h, i) => (
                  <span
                    key={i}
                    className="text-[11px] text-[#D4D0C8] bg-[#171717] px-2.5 py-1 rounded-md border border-[#2b2b2b] flex items-center gap-1.5"
                  >
                    <span className="text-[#F0EEE8]">✓</span>
                    <span>{h}</span>
                  </span>
                ))}
              </div>

              {/* Associated Artifact Link */}
              {milestone.relatedProject && (
                <div className="mt-4 pt-3 border-t border-[#262626] flex items-center justify-between text-xs">
                  <span className="text-[#888888]">ASSOCIATED ARTIFACT:</span>
                  <a
                    href="#systems"
                    className="text-[#F0EEE8] hover:text-white hover:underline flex items-center gap-1 font-semibold group"
                  >
                    <span>{milestone.relatedProject}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                </div>
              )}
            </ScrollBlock>
          );
        })}
      </div>

    </section>
  );
};
