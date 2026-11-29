import { useEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Award,
  Briefcase,
  ChevronRight,
  FolderGit2,
  GraduationCap,
  Languages,
  Palette,
  Sparkles,
  Text,
  User,
  type LucideIcon,
} from 'lucide-react';
import { cvSchema } from '../../schema/cv.schema';
import { getActiveCv, useActiveCv, useCvStore } from '../../store/useCvStore';
import { useUi } from '../../i18n/ui';
import type { CV } from '../../types/cv';
import { DesignPanel } from '../design/DesignPanel';
import {
  BasicsSection,
  CertificationsSection,
  EducationSection,
  ExperienceSection,
  LanguagesSection,
  ProjectsSection,
  SkillsSection,
  SummarySection,
} from './sections';

const SYNC_DELAY_MS = 250;

/**
 * One form for the whole CV. Values flow one way: form -> store (debounced) -> preview + localStorage.
 * App keys this component by CV id, so switching CVs remounts it with that CV's values.
 */
export function Editor() {
  const updateContent = useCvStore((s) => s.updateContent);
  const [defaultValues] = useState(() => getActiveCv()!);
  const form = useForm<CV>({ defaultValues, resolver: zodResolver(cvSchema), mode: 'onChange' });
  const t = useUi();

  useEffect(() => {
    let timer: number | undefined;
    const cvId = defaultValues.id;
    // Always writes to this editor's CV, even if another CV became active in the meantime.
    const sync = () => updateContent(cvId, structuredClone(form.getValues()));
    const subscription = form.watch(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = undefined;
        sync();
      }, SYNC_DELAY_MS);
    });
    // Apply a pending edit right away before printing (so the PDF is current) and when leaving the page
    // (so it is saved). Capture listeners on window run before App's normal beforeprint handler,
    // which reads the store to set the PDF file name.
    const flush = () => {
      if (timer === undefined) return;
      window.clearTimeout(timer);
      timer = undefined;
      flushSync(sync);
    };
    window.addEventListener('beforeprint', flush, { capture: true });
    window.addEventListener('pagehide', flush);
    return () => {
      subscription.unsubscribe();
      // Save a pending edit when switching to another CV.
      if (timer !== undefined) {
        window.clearTimeout(timer);
        sync();
      }
      window.removeEventListener('beforeprint', flush, { capture: true });
      window.removeEventListener('pagehide', flush);
    };
  }, [form, updateContent, defaultValues.id]);

  return (
    <FormProvider {...form}>
      <form onSubmit={(e) => e.preventDefault()} className="divide-y divide-neutral-200" noValidate>
        <Section icon={Palette} title={t.sections.design}>
          <DesignSection />
        </Section>
        <Section icon={User} title={t.sections.personal} defaultOpen>
          <BasicsSection />
        </Section>
        <Section icon={Text} title={t.sections.summary}>
          <SummarySection />
        </Section>
        <Section icon={Briefcase} title={t.sections.experience}>
          <ExperienceSection />
        </Section>
        <Section icon={GraduationCap} title={t.sections.education}>
          <EducationSection />
        </Section>
        <Section icon={Sparkles} title={t.sections.skills}>
          <SkillsSection />
        </Section>
        <Section icon={FolderGit2} title={t.sections.projects}>
          <ProjectsSection />
        </Section>
        <Section icon={Award} title={t.sections.certifications}>
          <CertificationsSection />
        </Section>
        <Section icon={Languages} title={t.sections.languages}>
          <LanguagesSection />
        </Section>
      </form>
    </FormProvider>
  );
}

function DesignSection() {
  const meta = useActiveCv()?.meta;
  return meta ? <DesignPanel meta={meta} /> : null;
}

function Section({
  icon: Icon,
  title,
  defaultOpen,
  children,
}: {
  icon: LucideIcon;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 px-5 py-3.5 text-sm font-semibold text-neutral-800 select-none hover:bg-neutral-50 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 text-neutral-400 transition group-open:rotate-90" />
        <Icon className="size-4 text-indigo-600" />
        {title}
      </summary>
      <div className="px-5 pt-1 pb-5">{children}</div>
    </details>
  );
}
