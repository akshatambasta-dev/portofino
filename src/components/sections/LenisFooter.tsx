import React, { useState, useEffect } from 'react';
import { Mail, MessageCircle, Send, CheckCircle2, Copy, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLenis } from 'lenis/react';
import { profile } from '../../data/profile';
import { LinkedInIcon, GitHubIcon } from '../icons/BrandIcons';

export const LenisFooter: React.FC<{ onOpenExplore?: () => void }> = ({
  onOpenExplore,
}) => {
  const [contactOpen, setContactOpen] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [dispatchStatus, setDispatchStatus] = useState<'idle' | 'transmitting' | 'sent' | 'error'>('idle');
  const [statusNotice, setStatusNotice] = useState<string>('');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = formState.name.trim();
    const email = formState.email.trim();
    const message = formState.message.trim();
    if (!name || !email || !message) return;

    setDispatchStatus('transmitting');
    setStatusNotice('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      if (res.ok) {
        setStatusNotice(`Your message has been delivered via SMTP to ${profile.socials.email.address}.`);
        setDispatchStatus('sent');
        setFormState({ name: '', email: '', message: '' });
        return;
      }
    } catch {
      // Static preview or host without /api/contact falls through to FormSubmit / mailto
    }

    try {
      const fallbackRes = await fetch(`https://formsubmit.co/ajax/${profile.socials.email.address}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `Portfolio Inquiry from ${name}`,
        }),
      });

      if (fallbackRes.ok) {
        setStatusNotice(`Your inquiry has been dispatched to ${profile.socials.email.address}.`);
        setDispatchStatus('sent');
        setFormState({ name: '', email: '', message: '' });
        return;
      }
    } catch {
      // Offline / blocked network falls back cleanly to default email client
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name / Organization: ${name}\nReply Email: ${email}\n\n${message}`);
    window.location.href = `mailto:${profile.socials.email.address}?subject=${subject}&body=${body}`;
    setStatusNotice(`Your email app should open pre-filled to ${profile.socials.email.address}.`);
    setDispatchStatus('sent');
  };

  const openWhatsApp = () => {
    const name = formState.name.trim();
    const message = formState.message.trim();
    const text = message
      ? `Hi Akshat${name ? `, I'm ${name}` : ''}. ${message}`
      : `Hi Akshat, I saw your portfolio and would like to connect.`;
    window.open(`${profile.socials.whatsapp.url}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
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
      className="relative min-h-[100svh] lg:min-h-screen w-full flex flex-col justify-between pt-20 pb-[max(24px,env(safe-area-inset-bottom,24px))] px-4 sm:px-8 max-w-[1440px] mx-auto z-10 text-[#F8F1E7]"
      aria-label="Contact and Footer"
    >
      {/* Top-left Giant Headline */}
      <div className="pt-2 sm:pt-4">
        <h2 className="font-anton text-[12.5vw] sm:text-[11vw] lg:text-[128px] leading-[0.86] text-[#F8F1E7]">
          OPEN TO
          <br />
          <span className="inline-block bg-[#5B0F18] text-[#F8F1E7] px-3 py-1 mt-1">
            NEW PROJECTS
          </span>
        </h2>
      </div>

      {/* Middle-Right & Bottom-Left Closing Block */}
      <div className="relative my-auto py-6 sm:py-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8 lg:gap-10">
        {/* Bottom-left CTA Pill */}
        <div className="order-2 lg:order-1">
          <button
            onClick={() => setContactOpen(true)}
            className="lenis-pill-btn group flex items-center gap-3 bg-[#5B0F18] text-[#F8F1E7] hover:text-[#0B0B0B] rounded-[12px] p-1.5 pr-6 border border-[#F8F1E7]/15 transition-colors shadow-lg"
          >
            <span className="w-10 h-10 rounded-[8px] bg-[#0B0B0B] text-[#F8F1E7] flex items-center justify-center shrink-0 transition-transform group-hover:scale-95">
              <Mail className="w-4 h-4" />
            </span>
            <span className="font-mono text-xs font-bold tracking-wider uppercase">
              CONTACT ME
            </span>
          </button>
        </div>

        {/* Bottom-right Giant Display */}
        <div className="order-1 lg:order-2 text-left lg:text-right">
          <h2 className="font-anton text-[11.5vw] sm:text-[10vw] lg:text-[118px] leading-[0.86] text-[#F8F1E7]">
            INTERNSHIPS,
            <br />
            RESEARCH &amp; WORK
          </h2>
        </div>
      </div>

      {/* Bottom Links Bar */}
      <div className="pt-6 border-t border-[#F8F1E7]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] font-bold tracking-wider uppercase text-[#F8F1E7]">
        <div className="flex flex-wrap items-center gap-5 sm:gap-8">
          <a
            href={profile.socials.linkedin.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-75 underline decoration-[#5B0F18] decoration-2 underline-offset-4 transition-opacity"
          >
            LINKEDIN
          </a>
          <a
            href={profile.socials.github.url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-75 underline decoration-[#5B0F18] decoration-2 underline-offset-4 transition-opacity uppercase"
          >
            GITHUB
          </a>
          <a
            href={`mailto:${profile.socials.email.address}`}
            className="hover:opacity-75 underline decoration-[#5B0F18] decoration-2 underline-offset-4 transition-opacity uppercase"
          >
            EMAIL
          </a>
          <a
            href={profile.socials.whatsapp.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-75 underline decoration-[#5B0F18] decoration-2 underline-offset-4 transition-opacity uppercase"
          >
            WHATSAPP
          </a>
          {onOpenExplore && (
            <button
              type="button"
              onClick={onOpenExplore}
              className="hover:opacity-75 underline decoration-[#5B0F18] decoration-2 underline-offset-4 transition-opacity uppercase"
            >
              EXPLORE DEMOS ↗
            </button>
          )}
          <span className="text-[#F8F1E7]/55">SAII PUNE · {profile.coordinates}</span>
        </div>

        <button
          onClick={scrollToTop}
          className="hover:opacity-75 underline decoration-[#5B0F18] decoration-2 underline-offset-4 transition-opacity uppercase"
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
              className="fixed inset-0 bg-[#0B0B0B]/80 backdrop-blur-md cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-2xl bg-[#0B0B0B] text-[#F8F1E7] border border-[#F8F1E7]/15 rounded-2xl p-6 sm:p-8 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label="Open Channel Dispatch"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#F8F1E7]/15 mb-6">
                <div className="font-mono text-xs uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#5B0F18]" />
                  <span>CONTACT // DIRECT INQUIRY</span>
                </div>
                <button
                  onClick={() => setContactOpen(false)}
                  className="p-1.5 rounded-lg border border-[#F8F1E7]/15 hover:border-[#5B0F18] text-[#F8F1E7]/75 hover:text-[#F8F1E7] transition-colors"
                  aria-label="Close Contact Modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Social / Channel Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 font-mono text-xs">
                <a
                  href={profile.socials.linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/15 hover:border-[#5B0F18] transition-colors flex items-center gap-2.5"
                >
                  <LinkedInIcon className="w-4 h-4 text-[#F8F1E7] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-[#F8F1E7]">LINKEDIN</div>
                    <div className="text-[10px] text-[#F8F1E7]/65 truncate">akshat-ambasta</div>
                  </div>
                </a>

                <a
                  href={profile.socials.github.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/15 hover:border-[#5B0F18] transition-colors flex items-center gap-2.5"
                >
                  <GitHubIcon className="w-4 h-4 text-[#F8F1E7] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-[#F8F1E7]">GITHUB</div>
                    <div className="text-[10px] text-[#F8F1E7]/65 truncate">akshatambasta-dev</div>
                  </div>
                </a>

                <div className="p-3.5 rounded-xl bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/15 flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${profile.socials.email.address}`}
                    className="flex items-center gap-2.5 min-w-0 hover:underline"
                  >
                    <Mail className="w-4 h-4 text-[#F8F1E7] shrink-0" />
                    <div className="min-w-0">
                      <div className="font-bold text-[#F8F1E7]">EMAIL</div>
                      <div className="text-[10px] text-[#F8F1E7]/65 truncate">
                        {profile.socials.email.address}
                      </div>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(profile.socials.email.address || '', 'email')}
                    className="text-[10px] text-[#F8F1E7]/70 hover:text-[#F8F1E7] shrink-0 flex items-center gap-1"
                    aria-label="Copy email address"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedLink === 'email' ? 'COPIED' : ''}</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8F1E7]/[0.04] border border-[#F8F1E7]/15 flex items-center justify-between gap-2">
                  <a
                    href={profile.socials.whatsapp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 min-w-0 hover:underline"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                    <div className="min-w-0">
                      <div className="font-bold text-[#F8F1E7]">WHATSAPP</div>
                      <div className="text-[10px] text-[#F8F1E7]/65 truncate">
                        {profile.socials.whatsapp.display}
                      </div>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(profile.socials.whatsapp.display, 'whatsapp')}
                    className="text-[10px] text-[#F8F1E7]/70 hover:text-[#F8F1E7] shrink-0 flex items-center gap-1"
                    aria-label="Copy WhatsApp number"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedLink === 'whatsapp' ? 'COPIED' : ''}</span>
                  </button>
                </div>
              </div>

              {dispatchStatus === 'sent' ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#5B0F18] mx-auto" />
                  <h3 className="font-extended font-bold text-lg text-[#F8F1E7]">
                    INQUIRY SENT
                  </h3>
                  <p className="text-xs text-[#F8F1E7]/70 max-w-sm mx-auto">
                    {statusNotice || `Delivered to ${profile.socials.email.address}. You can also message directly on WhatsApp (${profile.socials.whatsapp.display}).`}
                  </p>
                  <button
                    onClick={() => setDispatchStatus('idle')}
                    className="mt-2 px-4 py-2 rounded-lg border border-[#F8F1E7]/20 font-mono text-xs hover:border-[#5B0F18] transition-colors"
                  >
                    COMPOSE ANOTHER
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="contact-name" className="block text-[11px] text-[#F8F1E7]/75 mb-1.5">
                        Name or organization
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        placeholder="Jane Doe, Acme Labs"
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        className="w-full bg-[#0B0B0B] border border-[#F8F1E7]/20 focus:border-[#5B0F18] rounded-lg p-3 text-base text-[#F8F1E7] placeholder:text-[#F8F1E7]/35 outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-[11px] text-[#F8F1E7]/75 mb-1.5">
                        Email address
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="name@company.com"
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        className="w-full bg-[#0B0B0B] border border-[#F8F1E7]/20 focus:border-[#5B0F18] rounded-lg p-3 text-base text-[#F8F1E7] placeholder:text-[#F8F1E7]/35 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="block text-[11px] text-[#F8F1E7]/75 mb-1.5">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      placeholder="Project details, internship inquiry, or collaboration..."
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      className="w-full bg-[#0B0B0B] border border-[#F8F1E7]/20 focus:border-[#5B0F18] rounded-lg p-3 text-base text-[#F8F1E7] placeholder:text-[#F8F1E7]/35 outline-none resize-none font-sans"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="submit"
                      disabled={dispatchStatus === 'transmitting'}
                      className="w-full py-3.5 rounded-xl bg-[#5B0F18] hover:bg-[#F8F1E7] text-[#F8F1E7] hover:text-[#0B0B0B] font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{dispatchStatus === 'transmitting' ? 'SENDING...' : 'SEND EMAIL'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={openWhatsApp}
                      className="w-full py-3.5 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366] text-[#F8F1E7] hover:text-[#0B0B0B] border border-[#25D366]/45 font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WHATSAPP CHAT</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </footer>
  );
};
