import { useId } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import {
  newCertification,
  newEducation,
  newExperience,
  newLanguage,
  newLink,
  newProject,
  newSkill,
} from '../../../data/defaults';
import { formatDateRange, formatYearMonth } from '../../../lib/format';
import { useUi } from '../../../i18n/ui';
import type { CV } from '../../../types/cv';
import { ArraySection } from '../ArraySection';
import { CheckboxField, ListField, TextAreaField, TextField } from '../fields';
import { PhotoField } from '../PhotoField';

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const joinTitle = (...parts: unknown[]) => parts.map(str).filter(Boolean).join(' · ');

export function BasicsSection() {
  const t = useUi();
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <TextField name="basics.fullName" label={t.fields.fullName} className="col-span-2" />
        <TextField
          name="basics.headline"
          label={t.fields.headline}
          placeholder={t.fields.headlinePh}
          className="col-span-2"
        />
        <TextField name="basics.email" label={t.fields.email} type="email" />
        <TextField name="basics.phone" label={t.fields.phone} type="tel" />
        <TextField name="basics.location" label={t.fields.location} placeholder={t.fields.locationPh} className="col-span-2" />
        <PhotoField />
      </div>
      <div>
        <h4 className="mb-2 text-xs font-semibold text-neutral-600">{t.fields.links}</h4>
        <ArraySection
          name="basics.links"
          variant="row"
          addLabel={t.fields.add.link}
          createItem={newLink}
          renderFields={(i) => (
            <div className="grid grid-cols-[1fr_2fr] gap-2">
              <TextField name={`basics.links.${i}.label`} label={t.fields.label} placeholder="GitHub" />
              <TextField name={`basics.links.${i}.url`} label={t.fields.url} type="url" placeholder="https://" />
            </div>
          )}
        />
      </div>
    </div>
  );
}

export function SummarySection() {
  const t = useUi();
  return (
    <TextAreaField
      name="basics.summary"
      label={t.fields.summary}
      rows={5}
      hint={t.fields.summaryHint}
    />
  );
}

function ExperienceFields({ index }: { index: number }) {
  const t = useUi();
  const { control } = useFormContext<CV>();
  const current = useWatch({ control, name: `experience.${index}.current` });
  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField name={`experience.${index}.position`} label={t.fields.position} className="col-span-2" />
      <TextField name={`experience.${index}.company`} label={t.fields.company} />
      <TextField name={`experience.${index}.location`} label={t.fields.location} />
      <TextField name={`experience.${index}.startDate`} label={t.fields.start} type="month" placeholder="YYYY-MM" />
      {current ? (
        <div className="flex items-end pb-2 text-sm text-neutral-500">{t.fields.endPresent}</div>
      ) : (
        <TextField name={`experience.${index}.endDate`} label={t.fields.end} type="month" placeholder="YYYY-MM" />
      )}
      <CheckboxField name={`experience.${index}.current`} label={t.fields.currentlyWork} className="col-span-2" />
      <ListField
        name={`experience.${index}.highlights`}
        separator="line"
        label={t.fields.highlights}
        hint={t.fields.highlightsHint}
        rows={5}
        className="col-span-2"
      />
    </div>
  );
}

export function ExperienceSection() {
  const t = useUi();
  return (
    <ArraySection
      name="experience"
      addLabel={t.fields.add.experience}
      createItem={newExperience}
      emptyText={t.fields.empty.experience}
      getTitle={(v) => joinTitle(v.position, v.company)}
      getSubtitle={(v) => formatDateRange(str(v.startDate), str(v.endDate), v.current === true)}
      renderFields={(i) => <ExperienceFields index={i} />}
    />
  );
}

export function EducationSection() {
  const t = useUi();
  return (
    <ArraySection
      name="education"
      addLabel={t.fields.add.education}
      createItem={newEducation}
      emptyText={t.fields.empty.education}
      getTitle={(v) => joinTitle(v.degree, v.institution)}
      getSubtitle={(v) => formatDateRange(str(v.startDate), str(v.endDate))}
      renderFields={(i) => (
        <div className="grid grid-cols-2 gap-3">
          <TextField name={`education.${i}.institution`} label={t.fields.institution} className="col-span-2" />
          <TextField name={`education.${i}.degree`} label={t.fields.degree} placeholder={t.fields.degreePh} />
          <TextField name={`education.${i}.field`} label={t.fields.fieldOfStudy} />
          <TextField name={`education.${i}.startDate`} label={t.fields.start} type="month" placeholder="YYYY-MM" />
          <TextField name={`education.${i}.endDate`} label={t.fields.end} type="month" placeholder="YYYY-MM" />
          <TextField name={`education.${i}.gpa`} label={t.fields.gpa} placeholder="3.7 / 4.0" />
        </div>
      )}
    />
  );
}

export function SkillsSection() {
  const t = useUi();
  return (
    <ArraySection
      name="skills"
      addLabel={t.fields.add.skill}
      createItem={newSkill}
      emptyText={t.fields.empty.skills}
      getTitle={(v) => str(v.name)}
      getSubtitle={(v) => (Array.isArray(v.keywords) ? v.keywords.map(str).filter(Boolean).join(', ') : '')}
      renderFields={(i) => (
        <div className="grid gap-3">
          <TextField name={`skills.${i}.name`} label={t.fields.group} placeholder={t.fields.groupPh} />
          <ListField
            name={`skills.${i}.keywords`}
            separator="comma"
            label={t.fields.skills}
            placeholder="TypeScript, Go, SQL"
            hint={t.fields.commaHint}
          />
          <SkillLevelField index={i} />
        </div>
      )}
    />
  );
}

function SkillLevelField({ index }: { index: number }) {
  const t = useUi();
  const { register } = useFormContext<CV>();
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">
        {t.fields.level}
      </label>
      <select id={id} className="input" {...register(`skills.${index}.level`, { valueAsNumber: true })}>
        <option value={0}>{t.fields.levelNone}</option>
        <option value={1}>{t.fields.levelBasic}</option>
        <option value={2}>2</option>
        <option value={3}>{t.fields.levelGood}</option>
        <option value={4}>4</option>
        <option value={5}>{t.fields.levelExpert}</option>
      </select>
      <p className="mt-1 text-xs text-neutral-500">{t.fields.levelHint}</p>
    </div>
  );
}

export function ProjectsSection() {
  const t = useUi();
  return (
    <ArraySection
      name="projects"
      addLabel={t.fields.add.project}
      createItem={newProject}
      emptyText={t.fields.empty.projects}
      getTitle={(v) => str(v.name)}
      getSubtitle={(v) => str(v.url)}
      renderFields={(i) => (
        <div className="grid gap-3">
          <TextField name={`projects.${i}.name`} label={t.fields.name} />
          <TextField name={`projects.${i}.url`} label={t.fields.urlOptional} type="url" placeholder="https://" />
          <TextAreaField name={`projects.${i}.description`} label={t.fields.description} rows={3} />
          <ListField
            name={`projects.${i}.tech`}
            separator="comma"
            label={t.fields.technologies}
            placeholder="React, PostgreSQL"
            hint={t.fields.commaHint}
          />
        </div>
      )}
    />
  );
}

export function CertificationsSection() {
  const t = useUi();
  return (
    <ArraySection
      name="certifications"
      addLabel={t.fields.add.certification}
      createItem={newCertification}
      emptyText={t.fields.empty.certifications}
      getTitle={(v) => str(v.name)}
      getSubtitle={(v) => joinTitle(v.issuer, formatYearMonth(str(v.date)))}
      renderFields={(i) => (
        <div className="grid grid-cols-2 gap-3">
          <TextField name={`certifications.${i}.name`} label={t.fields.name} className="col-span-2" />
          <TextField name={`certifications.${i}.issuer`} label={t.fields.issuer} />
          <TextField name={`certifications.${i}.date`} label={t.fields.date} type="month" placeholder="YYYY-MM" />
          <TextField
            name={`certifications.${i}.url`}
            label={t.fields.credentialUrl}
            type="url"
            placeholder="https://"
            className="col-span-2"
          />
        </div>
      )}
    />
  );
}

export function LanguagesSection() {
  const t = useUi();
  return (
    <ArraySection
      name="languages"
      variant="row"
      addLabel={t.fields.add.language}
      createItem={newLanguage}
      renderFields={(i) => (
        <div className="grid grid-cols-2 gap-2">
          <TextField name={`languages.${i}.name`} label={t.fields.language} placeholder="English" />
          <TextField name={`languages.${i}.fluency`} label={t.fields.fluency} placeholder={t.fields.fluencyPh} />
        </div>
      )}
    />
  );
}
