import { ArrowUpRight, Download, Mail, Phone } from 'lucide-react';
import { ADRIEN_PROFILE } from '../data/adrienProfile';

export function AdrienPortfolioSections() {
  return (
    <>
      {/* KPI / Summary Strip (full-width below Hero Split) */}
      <section aria-label="Repères clés" className="border-t border-b border-[#E2E6E0] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {ADRIEN_PROFILE.metrics.map((metric) => (
            <div key={metric.label} className="flex flex-col gap-1">
              <span
                className="text-2xl font-semibold tracking-tight text-[#141715] tabular-nums"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {metric.value}
              </span>
              <span className="text-xs text-[#525B55] leading-relaxed">{metric.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Parcours Professionnel & Formation */}
      <section id="parcours" className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#5B3E8E] mb-2">Parcours & Formation</p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#141715] text-balance">
              Expérience terrain, CRM et développement commercial
            </h2>
            <p className="text-sm text-[#525B55] mt-4 leading-relaxed">
              {ADRIEN_PROFILE.objective}
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E2E6E0] border-t border-b border-[#E2E6E0]">
            {ADRIEN_PROFILE.experiences.map((exp) => (
              <article key={exp.id} className="py-7 first:pt-6 last:pb-6">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-[#141715]">{exp.role}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B55] mt-1">
                      <span className="font-semibold text-[#1B5E4A]">{exp.company}</span>
                      {exp.companyNote && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{exp.companyNote}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <time
                    className="text-xs text-[#525B55] tabular-nums whitespace-nowrap shrink-0"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {exp.period}
                  </time>
                </div>

                <p className="text-sm text-[#141715] mt-3 leading-relaxed">{exp.summary}</p>

                <ul className="mt-3 space-y-1.5 text-sm text-[#525B55]">
                  {exp.highlights.map((item) => (
                    <li key={item} className="leading-relaxed flex items-start gap-2.5">
                      <span className="text-[#5B3E8E] select-none mt-0.5" aria-hidden="true">
                        –
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {exp.link && (
                  <div className="mt-4">
                    <a
                      href={exp.link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B3E8E] hover:text-[#4A3175] underline underline-offset-4"
                    >
                      <span>{exp.link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </article>
            ))}

            {/* Formation */}
            <div className="py-7">
              <p className="text-xs font-medium text-[#1B5E4A] mb-4">Formation · ESCE</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {ADRIEN_PROFILE.education.map((edu) => (
                  <div key={edu.degree} className="flex flex-col gap-1">
                    <h3 className="text-base font-semibold text-[#141715]">{edu.degree}</h3>
                    <div className="flex items-center gap-2 text-xs text-[#525B55]">
                      <span>{edu.school}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                        {edu.period}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compétences & Passions */}
      <section id="competences" className="border-t border-[#E2E6E0] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="mb-12 max-w-2xl">
            <p className="text-xs font-medium text-[#1B5E4A] mb-2">Compétences & Intérêts</p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#141715] text-balance">
              Outils digitaux, posture commerciale et centres d’intérêt
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-[#FAFBF9] border border-[#E2E6E0] rounded-2xl">
              <h3 className="text-base font-semibold text-[#141715] mb-4">
                Compétences techniques
              </h3>
              <ul className="space-y-2.5 text-sm text-[#525B55]">
                {ADRIEN_PROFILE.technicalSkills.map((skill) => (
                  <li key={skill} className="flex items-center justify-between border-b border-[#E2E6E0]/70 pb-2 last:border-b-0 last:pb-0">
                    <span className="text-[#141715]">{skill}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 bg-[#FAFBF9] border border-[#E2E6E0] rounded-2xl">
              <h3 className="text-base font-semibold text-[#141715] mb-4">
                Savoir-être & Langues d’Adrien
              </h3>
              <ul className="space-y-2.5 text-sm text-[#525B55]">
                {ADRIEN_PROFILE.softSkills.map((skill) => (
                  <li key={skill} className="border-b border-[#E2E6E0]/70 pb-2 text-[#141715]">
                    {skill}
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-4 border-t border-[#E2E6E0] space-y-1.5">
                {ADRIEN_PROFILE.adrienLanguages.map((lang) => (
                  <div key={lang.name} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#141715]">{lang.name}</span>
                    <span className="text-[#525B55]">{lang.level}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 bg-[#FAFBF9] border border-[#E2E6E0] rounded-2xl">
              <h3 className="text-base font-semibold text-[#141715] mb-4">Passions</h3>
              <dl className="space-y-4">
                {ADRIEN_PROFILE.passions.map((passion) => (
                  <div key={passion.title} className="border-b border-[#E2E6E0]/70 pb-3 last:border-b-0 last:pb-0">
                    <dt className="text-xs font-medium text-[#5B3E8E]">{passion.title}</dt>
                    <dd className="text-sm text-[#141715] mt-0.5">{passion.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* CV & Contact Direct */}
      <section id="cv" className="border-t border-[#E2E6E0] bg-[#FAFBF9]">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#5B3E8E] mb-2">Document & Coordonnées</p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#141715] text-balance">
                  Consulter le CV complet ou contacter Adrien
                </h2>
                <p className="text-sm text-[#525B55] mt-3 leading-relaxed">
                  {ADRIEN_PROFILE.bio}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={ADRIEN_PROFILE.contact.cvPdfPath}
                  download="Adrien_Bozon_CV_Alternance.pdf"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#1B5E4A] hover:bg-[#144738] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Télécharger le CV (PDF)</span>
                </a>
                <a
                  href={`mailto:${ADRIEN_PROFILE.contact.email}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#141715] bg-white border border-[#E2E6E0] hover:bg-[#F3EFFA] hover:border-[#5B3E8E]/30 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Mail className="w-4 h-4 text-[#5B3E8E]" />
                  <span>Envoyer un e-mail</span>
                </a>
              </div>

              <div className="pt-4 border-t border-[#E2E6E0] space-y-2.5 text-sm">
                <div className="flex items-center gap-2.5 text-[#141715]">
                  <Phone className="w-4 h-4 text-[#1B5E4A] shrink-0" />
                  <a
                    href="tel:0628022184"
                    className="hover:underline tabular-nums"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {ADRIEN_PROFILE.contact.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2.5 text-[#141715]">
                  <Mail className="w-4 h-4 text-[#5B3E8E] shrink-0" />
                  <a href={`mailto:${ADRIEN_PROFILE.contact.email}`} className="hover:underline">
                    {ADRIEN_PROFILE.contact.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E2E6E0] rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E6E0] bg-[#FAFBF9]">
                <span className="text-xs font-medium text-[#525B55]">
                  Adrien_Bozon_CV_Alternance.pdf
                </span>
                <a
                  href={ADRIEN_PROFILE.contact.cvPdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1B5E4A] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>Ouvrir dans un onglet</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
              <iframe
                src={ADRIEN_PROFILE.contact.cvPdfPath}
                title="CV d'Adrien Bozon"
                className="w-full h-[540px] bg-[#F2F4F1]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
