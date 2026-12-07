import React, { useState, useEffect } from 'react';
import { Mail, Send, CheckCircle2, Copy, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLenis } from 'lenis/react';
import { profile } from '../../data/profile';
import { LinkedInIcon, GitHubIcon } from '../icons/BrandIcons';

export const LenisFooter: React.FC = () => {
  const [contactOpen, setContactOpen] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [dispatchStatus, setDispatchStatus] = useState<'idle' | 'transmitting' | 'sent'>('idle');
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    if (contactOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [contactOpen, lenis]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDispatchStatus('transmitting');
    setTimeout(() => setDispatchStatus('sent'), 850);
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(type);
    setTimeout(() => setCopiedLink(null), 2200);
  };

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.6 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer
      id="channel"
      className="relative min-h-screen w-full flex flex-col justify-between pt-20 pb-6 px-4 sm:px-8 max-w-[1440px] mx-auto z-10 text-[#0b0b0b]"
      aria-label="Contact and Footer"
    >
      {/* Top-left Giant Headline (matches "LENIS IS OPEN SOURCE") */}
      <div className="pt-4">
        <h2 className="font-anton text-[13vw] sm:text-[11vw] lg:text-[128px] leading-[0.86] text-[#0b0b0b]">
          AKSHAT IS
          <br />
          <span className="text-[#ff98a2]">OPEN TO BUILD</span>
        </h2>
      </div>

      {/* Middle-Right & Bottom-Left Closing Block (matches "OPEN TO FEATURES AND SPONSORS" + pink CTA) */}
      <div className="relative my-auto py-12 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        {/* Bottom-left CTA Pill (matches pink "BECOME A SPONSOR" pill) */}
        <div className="order-2 lg:order-1">
          <button
            onClick={() => setContactOpen(true)}
            className="lenis-pill-btn lenis-pill-btn-light group flex items-center gap-3 bg-[#ff98a2] text-black hover:text-white rounded-[12px] p-1.5 pr-6 transition-colors shadow-lg"
          >
            <span className="w-10 h-10 rounded-[8px] bg-white text-black flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </span>
            <span className="font-mono text-xs font-bold tracking-wider uppercase">
              TRANSMIT MESSAGE
            </span>
          </button>
        </div>

        {/* Bottom-right Giant Display */}
        <div className="order-1 lg:order-2 text-left lg:text-right">
          <h2 className="font-anton text-[12vw] sm:text-[10vw] lg:text-[118px] leading-[0.86] text-[#0b0b0b]">
            SYSTEMS, AI &amp;
            <br />
            COLLABORATIONS
          </h2>
        </div>
      </div>

      {/* Bottom Links Bar (exact lenis.dev footer link bar) */}
      <div className="pt-6 border-t border-black/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] font-bold tracking-wider uppercase text-[#0b0b0b]">
        <div className="flex flex-wrap items-center gap-5 sm:gap-8">
          <a
            href={profile.socials.linkedin.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#ff98a2] transition-colors"
          >
            LINKEDIN
          </a>
          <button
            onClick={() => setContactOpen(true)}
            className="hover:text-[#ff98a2] transition-colors uppercase"
          >
            GITHUB
          </button>
          <button
            onClick={() => setContactOpen(true)}
            className="hover:text-[#ff98a2] transition-colors uppercase"
          >
            EMAIL
          </button>
          <span className="text-black/55">SAII PUNE · {profile.coordinates}</span>
        </div>

        <button
          onClick={scrollToTop}
          className="hover:text-[#ff98a2] transition-colors uppercase"
        >
          BACK TO TOP ↑
        </button>
      </div>

      {/* Direct Transmission Modal */}
      <AnimatePresence>
        {contactOpen && (
          <div
            data-lenis-prevent
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setContactOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-2xl bg-[#0b0b0b] text-white border border-white/15 rounded-2xl p-6 sm:p-8 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label="Open Channel Dispatch"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/15 mb-6">
                <div className="font-mono text-xs uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#ff98a2]" />
                  <span>OPEN CHANNEL // DIRECT TRANSMISSION</span>
                </div>
                <button
                  onClick={() => setContactOpen(false)}
                  className="p-1.5 rounded-lg border border-white/15 hover:border-[#ff98a2] text-white/75 hover:text-white transition-colors"
                  aria-label="Close Contact Modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Social / Channel Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 font-mono text-xs">
                <a
                  href={profile.socials.linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-white/[0.04] border border-white/15 hover:border-[#ff98a2] transition-colors flex items-center gap-2.5"
                >
                  <LinkedInIcon className="w-4 h-4 text-[#ff98a2] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-white">LINKEDIN</div>
                    <div className="text-[10px] text-white/55 truncate">VERIFIED LIVE</div>
                  </div>
                </a>

                <button
                  onClick={() => copyToClipboard('[add GitHub URL]', 'github')}
                  className="p-3.5 rounded-xl bg-white/[0.04] border border-white/15 hover:border-white/40 transition-colors flex items-center justify-between gap-2 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GitHubIcon className="w-4 h-4 text-white/60 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-bold text-white">GITHUB</div>
                      <div className="text-[10px] text-white/45 truncate">
                        {copiedLink === 'github' ? 'COPIED' : profile.socials.github.placeholderText}
                      </div>
                    </div>
                  </div>
                  <Copy className="w-3 h-3 text-white/40 shrink-0" />
                </button>

                <button
                  onClick={() => copyToClipboard('[add email]', 'email')}
                  className="p-3.5 rounded-xl bg-white/[0.04] border border-white/15 hover:border-white/40 transition-colors flex items-center justify-between gap-2 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Mail className="w-4 h-4 text-white/60 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-bold text-white">EMAIL</div>
                      <div className="text-[10px] text-white/45 truncate">
                        {copiedLink === 'email' ? 'COPIED' : profile.socials.email.placeholderText}
                      </div>
                    </div>
                  </div>
                  <Copy className="w-3 h-3 text-white/40 shrink-0" />
                </button>
              </div>

              {dispatchStatus === 'sent' ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#ff98a2] mx-auto" />
                  <h3 className="font-extended font-bold text-lg text-white">
                    TRANSMISSION LOGGED
                  </h3>
                  <p className="text-xs text-white/65 max-w-sm mx-auto">
                    Your inquiry was captured in this session. You can also connect directly on LinkedIn above.
                  </p>
                  <button
                    onClick={() => setDispatchStatus('idle')}
                    className="mt-2 px-4 py-2 rounded-lg border border-white/20 font-mono text-xs hover:border-[#ff98a2] transition-colors"
                  >
                    SEND ANOTHER
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Your name or organization"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full bg-black border border-white/15 focus:border-[#ff98a2] rounded-lg p-3 text-white placeholder:text-white/35 outline-none"
                    />
                    <input
                      type="email"
                      required
                      placeholder="your.email@domain.com"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="w-full bg-black border border-white/15 focus:border-[#ff98a2] rounded-lg p-3 text-white placeholder:text-white/35 outline-none"
                    />
                  </div>
                  <textarea
                    rows={4}
                    required
                    placeholder="Inquiry regarding IoT hardware, AI prototypes, or collaborations..."
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    className="w-full bg-black border border-white/15 focus:border-[#ff98a2] rounded-lg p-3 text-white placeholder:text-white/35 outline-none resize-none font-sans"
                  />
                  <button
                    type="submit"
                    disabled={dispatchStatus === 'transmitting'}
                    className="w-full py-3.5 rounded-xl bg-[#ff98a2] hover:bg-white text-black font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{dispatchStatus === 'transmitting' ? 'DISPATCHING...' : 'TRANSMIT MESSAGE'}</span>
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </footer>
  );
};
