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
import type { CV } from '../../../types/cv';
import { ArraySection } from '../ArraySection';
import { CheckboxField, ListField, TextAreaField, TextField } from '../fields';
import { PhotoField } from '../PhotoField';

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const joinTitle = (...parts: unknown[]) => parts.map(str).filter(Boolean).join(' · ');

export function BasicsSection() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <TextField name="basics.fullName" label="Full name" className="col-span-2" />
        <TextField
          name="basics.headline"
          label="Headline"
          placeholder="e.g. Senior Software Engineer"
          className="col-span-2"
        />
        <TextField name="basics.email" label="Email" type="email" />
        <TextField name="basics.phone" label="Phone" type="tel" />
        <TextField name="basics.location" label="Location" placeholder="City, Country" className="col-span-2" />
        <PhotoField />
      </div>
      <div>
        <h4 className="mb-2 text-xs font-semibold text-neutral-600">Links</h4>
        <ArraySection
          name="basics.links"
          variant="row"
          addLabel="Add link"
          createItem={newLink}
          renderFields={(i) => (
            <div className="grid grid-cols-[1fr_2fr] gap-2">
              <TextField name={`basics.links.${i}.label`} label="Label" placeholder="GitHub" />
              <TextField name={`basics.links.${i}.url`} label="URL" type="url" placeholder="https://" />
            </div>
          )}
        />
      </div>
    </div>
  );
}

export function SummarySection() {
  return (
    <TextAreaField
      name="basics.summary"
      label="Professional summary"
      rows={5}
      hint="2–4 sentences about your experience, strengths, and what you are looking for."
    />
  );
}

function ExperienceFields({ index }: { index: number }) {
  const { control } = useFormContext<CV>();
  const current = useWatch({ control, name: `experience.${index}.current` });
  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField name={`experience.${index}.position`} label="Position" className="col-span-2" />
      <TextField name={`experience.${index}.company`} label="Company" />
      <TextField name={`experience.${index}.location`} label="Location" />
      <TextField name={`experience.${index}.startDate`} label="Start" type="month" placeholder="YYYY-MM" />
      {current ? (
        <div className="flex items-end pb-2 text-sm text-neutral-500">End: Present</div>
      ) : (
        <TextField name={`experience.${index}.endDate`} label="End" type="month" placeholder="YYYY-MM" />
      )}
      <CheckboxField name={`experience.${index}.current`} label="I currently work here" className="col-span-2" />
      <ListField
        name={`experience.${index}.highlights`}
        separator="line"
        label="Highlights"
        hint="One achievement per line. Start with a verb and include numbers where you can."
        rows={5}
        className="col-span-2"
      />
    </div>
  );
}

export function ExperienceSection() {
  return (
    <ArraySection
      name="experience"
      addLabel="Add experience"
      createItem={newExperience}
      emptyText="No work experience yet."
      getTitle={(v) => joinTitle(v.position, v.company)}
      getSubtitle={(v) => formatDateRange(str(v.startDate), str(v.endDate), v.current === true)}
      renderFields={(i) => <ExperienceFields index={i} />}
    />
  );
}

export function EducationSection() {
  return (
    <ArraySection
      name="education"
      addLabel="Add education"
      createItem={newEducation}
      emptyText="No education yet."
      getTitle={(v) => joinTitle(v.degree, v.institution)}
      getSubtitle={(v) => formatDateRange(str(v.startDate), str(v.endDate))}
      renderFields={(i) => (
        <div className="grid grid-cols-2 gap-3">
          <TextField name={`education.${i}.institution`} label="Institution" className="col-span-2" />
          <TextField name={`education.${i}.degree`} label="Degree" placeholder="e.g. B.Sc." />
          <TextField name={`education.${i}.field`} label="Field of study" />
          <TextField name={`education.${i}.startDate`} label="Start" type="month" placeholder="YYYY-MM" />
          <TextField name={`education.${i}.endDate`} label="End" type="month" placeholder="YYYY-MM" />
          <TextField name={`education.${i}.gpa`} label="GPA (optional)" placeholder="3.7 / 4.0" />
        </div>
      )}
    />
  );
}

export function SkillsSection() {
  return (
    <ArraySection
      name="skills"
      addLabel="Add skill group"
      createItem={newSkill}
      emptyText="No skills yet."
      getTitle={(v) => str(v.name)}
      getSubtitle={(v) => (Array.isArray(v.keywords) ? v.keywords.map(str).filter(Boolean).join(', ') : '')}
      renderFields={(i) => (
        <div className="grid gap-3">
          <TextField name={`skills.${i}.name`} label="Group" placeholder="e.g. Languages" />
          <ListField
            name={`skills.${i}.keywords`}
            separator="comma"
            label="Skills"
            placeholder="TypeScript, Go, SQL"
            hint="Separate with commas."
          />
          <SkillLevelField index={i} />
        </div>
      )}
    />
  );
}

function SkillLevelField({ index }: { index: number }) {
  const { register } = useFormContext<CV>();
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">
        Level (optional)
      </label>
      <select id={id} className="input" {...register(`skills.${index}.level`, { valueAsNumber: true })}>
        <option value={0}>Not shown</option>
        <option value={1}>1 – Basic</option>
        <option value={2}>2</option>
        <option value={3}>3 – Good</option>
        <option value={4}>4</option>
        <option value={5}>5 – Expert</option>
      </select>
      <p className="mt-1 text-xs text-neutral-500">Shown as a bar in Wave and as dots in Ribbon.</p>
    </div>
  );
}

export function ProjectsSection() {
  return (
    <ArraySection
      name="projects"
      addLabel="Add project"
      createItem={newProject}
      emptyText="No projects yet."
      getTitle={(v) => str(v.name)}
      getSubtitle={(v) => str(v.url)}
      renderFields={(i) => (
        <div className="grid gap-3">
          <TextField name={`projects.${i}.name`} label="Name" />
          <TextField name={`projects.${i}.url`} label="URL (optional)" type="url" placeholder="https://" />
          <TextAreaField name={`projects.${i}.description`} label="Description" rows={3} />
          <ListField
            name={`projects.${i}.tech`}
            separator="comma"
            label="Technologies"
            placeholder="React, PostgreSQL"
            hint="Separate with commas."
          />
        </div>
      )}
    />
  );
}

export function CertificationsSection() {
  return (
    <ArraySection
      name="certifications"
      addLabel="Add certification"
      createItem={newCertification}
      emptyText="No certifications yet."
      getTitle={(v) => str(v.name)}
      getSubtitle={(v) => joinTitle(v.issuer, formatYearMonth(str(v.date)))}
      renderFields={(i) => (
        <div className="grid grid-cols-2 gap-3">
          <TextField name={`certifications.${i}.name`} label="Name" className="col-span-2" />
          <TextField name={`certifications.${i}.issuer`} label="Issuer" />
          <TextField name={`certifications.${i}.date`} label="Date" type="month" placeholder="YYYY-MM" />
          <TextField
            name={`certifications.${i}.url`}
            label="Credential URL (optional)"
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
  return (
    <ArraySection
      name="languages"
      variant="row"
      addLabel="Add language"
      createItem={newLanguage}
      renderFields={(i) => (
        <div className="grid grid-cols-2 gap-2">
          <TextField name={`languages.${i}.name`} label="Language" placeholder="English" />
          <TextField name={`languages.${i}.fluency`} label="Fluency" placeholder="Native, Fluent, Basic…" />
        </div>
      )}
    />
  );
}
