import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { CAREER_STORY } from '../data/portfolioData';
import { ContactFormInput, validateContactForm } from '../utils/storySimulations';

const TOPICS = [
  'Turning Data into Product Clarity',
  'Speaking or Interactive Workshop',
  'Advisory & Strategy Chat',
  'Just Saying Hello',
];

interface ExperienceAndContactProps {
  nameInputRef: React.RefObject<HTMLInputElement | null>;
}

export const ExperienceAndContact: React.FC<ExperienceAndContactProps> = ({ nameInputRef }) => {
  const [emailCopied, setEmailCopied] = useState(false);

  const [formState, setFormState] = useState<ContactFormInput>({
    name: '',
    email: '',
    topic: TOPICS[0],
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [submittedRecord, setSubmittedRecord] = useState<ContactFormInput | null>(null);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText('ayushgurjar201105@gmail.com');
      }
    } catch {
      // Visual confirmation still triggers
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2200);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = validateContactForm(formState);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmittedRecord({ ...formState });
  };

  const handleResetForm = () => {
    setSubmittedRecord(null);
    setFormState({
      name: '',
      email: '',
      topic: TOPICS[0],
      message: '',
    });
    setErrors({});
  };

  return (
    <>
      {/* About Ayush — Unboxed Architectural 5/7 Editorial Split */}
      <section id="about" className="border-t border-[#E4E4E0] py-20 lg:py-28">
        <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start">
            {/* Editorial Manifesto & Identity Metadata */}
            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#69707D]">
                The Person Behind the Work
              </p>
              <h2
                className="mt-3 font-display text-3xl font-normal tracking-tight text-[#111318] sm:text-5xl sm:leading-[1.06]"
                style={{ textWrap: 'balance' }}
              >
                Data only matters when it makes life <span className="italic text-[#1D4ED8]">clearer.</span>
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#4B5262]">
                Based in Indore, Madhya Pradesh—I build practical machine learning, edge computer vision, and real-time AI systems designed for real people.
              </p>

              <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-[#DFDFDA] pt-6">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                    Based In
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-[#111318]">
                    Indore, Madhya Pradesh
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                    Core Focus
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-[#111318]">
                    ML, Vision &amp; Voice AI
                  </dd>
                </div>
              </dl>
            </div>

            {/* Hairline Career Index */}
            <div className="lg:col-span-7 lg:pt-2">
              <div className="divide-y divide-[#DFDFDA] border-y border-[#DFDFDA]">
                {CAREER_STORY.map((item) => (
                  <div
                    key={item.period}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                  >
                    <div className="font-mono text-xs tabular-nums text-[#69707D] sm:col-span-4">
                      {item.period}
                    </div>
                    <div className="sm:col-span-8">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <h3 className="font-sans text-[15px] font-semibold text-[#111318]">
                          {item.role}
                        </h3>
                        <span className="text-xs text-[#69707D]">· {item.place}</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4B5262]">{item.story}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section — Open Architectural Canvas with Unboxed Hairline Inputs */}
      <section id="contact" className="border-t border-[#E4E4E0] bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#69707D]">
                Say Hello
              </p>
              <h2
                className="mt-3 font-display text-3xl font-normal tracking-tight text-[#111318] sm:text-5xl sm:leading-[1.06]"
                style={{ textWrap: 'balance' }}
              >
                Got a question worth <span className="italic text-[#1D4ED8]">exploring?</span>
              </h2>

              <div className="mt-10 border-t border-[#E4E4E0] pt-6">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                  Direct Email
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <span className="font-mono text-sm text-[#111318]">ayushgurjar201105@gmail.com</span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address ayushgurjar201105@gmail.com"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDFDA] px-3 py-1 text-xs font-medium text-[#111318] whitespace-nowrap shrink-0 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submittedRecord ? (
                <div
                  className="border-t border-b border-[#111318] py-10"
                  role="status"
                  data-testid="contact-success"
                >
                  <p className="font-mono text-xs uppercase tracking-wider text-[#1D4ED8]">
                    Note Received
                  </p>
                  <h3 className="mt-3 font-display text-3xl font-normal text-[#111318]">
                    Thanks for writing, {submittedRecord.name}.
                  </h3>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#4B5262]">
                    I got your note on{' '}
                    <span className="font-medium text-[#111318]">{submittedRecord.topic}</span> and will reply to{' '}
                    <span className="font-mono text-xs text-[#111318]">{submittedRecord.email}</span> shortly.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="mt-7 inline-flex items-center rounded-full border border-[#111318] px-5 py-2 text-xs font-medium text-[#111318] transition-colors hover:bg-[#111318] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-7">
                  <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                        Your Name
                      </label>
                      <input
                        ref={nameInputRef}
                        id="contact-name"
                        name="name"
                        type="text"
                        value={formState.name}
                        onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                        placeholder="Maya Patel"
                        aria-invalid={Boolean(errors.name)}
                        className="mt-2 w-full border-b border-[#CFCFC9] bg-transparent pb-2.5 text-base text-[#111318] placeholder:text-[#A3AAB8] focus:border-[#1D4ED8] focus:outline-none"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-[#B45309]" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        value={formState.email}
                        onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                        placeholder="maya@company.com"
                        aria-invalid={Boolean(errors.email)}
                        className="mt-2 w-full border-b border-[#CFCFC9] bg-transparent pb-2.5 text-base text-[#111318] placeholder:text-[#A3AAB8] focus:border-[#1D4ED8] focus:outline-none"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-[#B45309]" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      name="topic"
                      value={formState.topic}
                      onChange={(e) => setFormState((s) => ({ ...s, topic: e.target.value }))}
                      className="mt-2 w-full border-b border-[#CFCFC9] bg-transparent pb-2.5 text-base text-[#111318] focus:border-[#1D4ED8] focus:outline-none"
                    >
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                      Your Note
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={3}
                      value={formState.message}
                      onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                      placeholder="Tell me about your idea, workshop, or question..."
                      aria-invalid={Boolean(errors.message)}
                      className="mt-2 w-full resize-none border-b border-[#CFCFC9] bg-transparent pb-2.5 text-base text-[#111318] placeholder:text-[#A3AAB8] focus:border-[#1D4ED8] focus:outline-none"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-[#B45309]" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-[#69707D]">Replies within 48 hours.</span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-6 py-2.5 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                    >
                      <span>Send Note</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
