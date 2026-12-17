'use client';

import { KeyboardEvent, useState } from 'react';
import { FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import {
  LANGUAGE_PROFICIENCY_OPTIONS,
  LanguageProficiency,
} from '@/lib/types';
import { useResumeEditorStore } from '@/lib/store/ResumeEditorStore';
import { generateClientId } from '@/features/resumes/utils/resumeHelpers';

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400';
const labelCls = 'block text-xs font-medium text-muted mb-1';
const cardCls = 'rounded-xl border border-border bg-surface-subtle/35 p-4 space-y-3';
const addBtnCls =
  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition-opacity';

export function SummaryEditor() {
  const { draft, updateContent } = useResumeEditorStore();
  if (!draft) return null;
  const summary = draft.content.summary;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-ink">
          Professional Summary / Career Objective
        </h2>
        <p className="text-xs text-muted mt-0.5">
          Write 2–4 concise sentences highlighting your strengths and career
          goals.
        </p>
      </div>

      <div>
        <span className={labelCls}>Section Heading</span>
        <div className="flex flex-wrap gap-2 mb-2">
          {['Career Objective', 'Professional Summary', 'Profile'].map(
            (preset) => (
              <button
                key={preset}
                type="button"
                onClick={() =>
                  updateContent((c) => {
                    c.summary.heading = preset;
                  })
                }
                className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                  summary.heading === preset
                    ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 border-transparent'
                    : 'border-border text-muted hover:text-ink'
                }`}
              >
                {preset}
              </button>
            )
          )}
        </div>
        <input
          type="text"
          value={summary.heading}
          onChange={(e) =>
            updateContent((c) => {
              c.summary.heading = e.target.value;
            })
          }
          placeholder="Career Objective"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Summary Text</label>
        <textarea
          rows={6}
          value={summary.text}
          onChange={(e) =>
            updateContent((c) => {
              c.summary.text = e.target.value;
            })
          }
          placeholder="Motivated software engineer with 3+ years of experience building scalable web applications..."
          className={inputCls}
        />
      </div>
    </div>
  );
}

export function ExperienceEditor() {
  const { draft, updateContent } = useResumeEditorStore();
  if (!draft) return null;
  const items = draft.content.experience;

  const addItem = () => {
    updateContent((c) => {
      c.experience.push({
        id: generateClientId(),
        company: '',
        position: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        responsibilities: '',
      });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Work Experience</h2>
          <p className="text-xs text-muted mt-0.5">
            List your roles in reverse chronological order. Put each
            responsibility on a new line for clean bullet points.
          </p>
        </div>
        <button type="button" onClick={addItem} className={addBtnCls}>
          <FiPlus className="w-3.5 h-3.5" /> Add Role
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted">No work experience entries yet.</p>
          <button
            type="button"
            onClick={addItem}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline"
          >
            <FiPlus className="w-3.5 h-3.5" /> Add your first position
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div key={item.id} className={cardCls}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">
                  Experience #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateContent((c) => {
                      c.experience.splice(idx, 1);
                    })
                  }
                  className="p-1 text-muted hover:text-red-600 transition-colors"
                  title="Remove entry"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Job Title / Position</label>
                  <input
                    type="text"
                    value={item.position}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.experience[idx].position = e.target.value;
                      })
                    }
                    placeholder="e.g., Software Engineer"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Company / Organization</label>
                  <input
                    type="text"
                    value={item.company}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.experience[idx].company = e.target.value;
                      })
                    }
                    placeholder="e.g., Pathao Ltd."
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Location (optional)</label>
                  <input
                    type="text"
                    value={item.location}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.experience[idx].location = e.target.value;
                      })
                    }
                    placeholder="Dhaka, Bangladesh"
                    className={inputCls}
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.current}
                      onChange={(e) =>
                        updateContent((c) => {
                          c.experience[idx].current = e.target.checked;
                          if (e.target.checked) c.experience[idx].endDate = '';
                        })
                      }
                      className="rounded border-border accent-zinc-900 dark:accent-zinc-100"
                    />
                    Currently working here
                  </label>
                </div>
                <div>
                  <label className={labelCls}>Start Date</label>
                  <input
                    type="text"
                    value={item.startDate}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.experience[idx].startDate = e.target.value;
                      })
                    }
                    placeholder="e.g., Jan 2023"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>End Date</label>
                  <input
                    type="text"
                    disabled={item.current}
                    value={item.current ? 'Present' : item.endDate}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.experience[idx].endDate = e.target.value;
                      })
                    }
                    placeholder="e.g., Dec 2025"
                    className={`${inputCls} disabled:opacity-60`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>
                    Responsibilities & Achievements (one bullet per line)
                  </label>
                  <textarea
                    rows={4}
                    value={item.responsibilities}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.experience[idx].responsibilities = e.target.value;
                      })
                    }
                    placeholder={
                      'Led migration to TypeScript and React Query reducing bugs by 35%\nBuilt REST APIs serving 50k+ daily active users'
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EducationEditor() {
  const { draft, updateContent } = useResumeEditorStore();
  if (!draft) return null;
  const items = draft.content.education;

  const addItem = () => {
    updateContent((c) => {
      c.education.push({
        id: generateClientId(),
        institution: '',
        degree: '',
        department: '',
        result: '',
        startYear: '',
        graduationYear: '',
        currentlyStudying: false,
      });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Education</h2>
          <p className="text-xs text-muted mt-0.5">
            Include university degrees, HSC, SSC, and academic results
            (CGPA/GPA).
          </p>
        </div>
        <button type="button" onClick={addItem} className={addBtnCls}>
          <FiPlus className="w-3.5 h-3.5" /> Add Education
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted">No education records yet.</p>
          <button
            type="button"
            onClick={addItem}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline"
          >
            <FiPlus className="w-3.5 h-3.5" /> Add education record
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div key={item.id} className={cardCls}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">
                  Education #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateContent((c) => {
                      c.education.splice(idx, 1);
                    })
                  }
                  className="p-1 text-muted hover:text-red-600 transition-colors"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Institution / University</label>
                  <input
                    type="text"
                    value={item.institution}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.education[idx].institution = e.target.value;
                      })
                    }
                    placeholder="e.g., Bangladesh University of Engineering and Technology (BUET)"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Degree / Examination</label>
                  <input
                    type="text"
                    value={item.degree}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.education[idx].degree = e.target.value;
                      })
                    }
                    placeholder="e.g., B.Sc. / BBA / HSC"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Department / Group</label>
                  <input
                    type="text"
                    value={item.department}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.education[idx].department = e.target.value;
                      })
                    }
                    placeholder="e.g., Computer Science & Engineering"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Result / CGPA / GPA</label>
                  <input
                    type="text"
                    value={item.result}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.education[idx].result = e.target.value;
                      })
                    }
                    placeholder="e.g., CGPA 3.78 / 4.00 or GPA 5.00"
                    className={inputCls}
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.currentlyStudying}
                      onChange={(e) =>
                        updateContent((c) => {
                          c.education[idx].currentlyStudying = e.target.checked;
                        })
                      }
                      className="rounded border-border accent-zinc-900 dark:accent-zinc-100"
                    />
                    Currently studying
                  </label>
                </div>
                <div>
                  <label className={labelCls}>Start Year (optional)</label>
                  <input
                    type="text"
                    value={item.startYear}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.education[idx].startYear = e.target.value;
                      })
                    }
                    placeholder="e.g., 2019"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Graduation / Passing Year</label>
                  <input
                    type="text"
                    disabled={item.currentlyStudying}
                    value={
                      item.currentlyStudying ? 'Ongoing' : item.graduationYear
                    }
                    onChange={(e) =>
                      updateContent((c) => {
                        c.education[idx].graduationYear = e.target.value;
                      })
                    }
                    placeholder="e.g., 2023"
                    className={`${inputCls} disabled:opacity-60`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SkillsEditor() {
  const { draft, updateContent } = useResumeEditorStore();
  const [techInput, setTechInput] = useState('');
  const [softInput, setSoftInput] = useState('');

  if (!draft) return null;
  const { technical, soft } = draft.content.skills;

  const addSkill = (bucket: 'technical' | 'soft', raw: string) => {
    const items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    updateContent((c) => {
      const existing = new Set(
        c.skills[bucket].map((s) => s.toLowerCase())
      );
      for (const item of items) {
        if (!existing.has(item.toLowerCase())) {
          c.skills[bucket].push(item);
          existing.add(item.toLowerCase());
        }
      }
    });
    if (bucket === 'technical') setTechInput('');
    else setSoftInput('');
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLInputElement>,
    bucket: 'technical' | 'soft',
    value: string
  ) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(bucket, value);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-ink">Skills</h2>
        <p className="text-xs text-muted mt-0.5">
          Press Enter or comma to add multiple skills quickly.
        </p>
      </div>

      {/* Technical Skills */}
      <div className={cardCls}>
        <label className="text-sm font-semibold text-ink">
          Technical Skills
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, 'technical', techInput)}
            placeholder="e.g., React, TypeScript, PostgreSQL, MS Excel"
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => addSkill('technical', techInput)}
            className={addBtnCls}
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {technical.map((skill, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-surface border border-border text-ink"
            >
              {skill}
              <button
                type="button"
                onClick={() =>
                  updateContent((c) => {
                    c.skills.technical.splice(idx, 1);
                  })
                }
                className="text-muted hover:text-red-600"
              >
                <FiX className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Soft Skills */}
      <div className={cardCls}>
        <label className="text-sm font-semibold text-ink">Soft Skills</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={softInput}
            onChange={(e) => setSoftInput(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, 'soft', softInput)}
            placeholder="e.g., Communication, Team Leadership, Problem Solving"
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => addSkill('soft', softInput)}
            className={addBtnCls}
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {soft.map((skill, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-surface border border-border text-ink"
            >
              {skill}
              <button
                type="button"
                onClick={() =>
                  updateContent((c) => {
                    c.skills.soft.splice(idx, 1);
                  })
                }
                className="text-muted hover:text-red-600"
              >
                <FiX className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProjectsEditor() {
  const { draft, updateContent } = useResumeEditorStore();
  if (!draft) return null;
  const items = draft.content.projects;

  const addItem = () => {
    updateContent((c) => {
      c.projects.push({
        id: generateClientId(),
        name: '',
        technologies: [],
        link: '',
        startDate: '',
        endDate: '',
        description: '',
      });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Projects</h2>
          <p className="text-xs text-muted mt-0.5">
            Highlight key personal, academic, or professional projects.
          </p>
        </div>
        <button type="button" onClick={addItem} className={addBtnCls}>
          <FiPlus className="w-3.5 h-3.5" /> Add Project
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted">No projects added yet.</p>
          <button
            type="button"
            onClick={addItem}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline"
          >
            <FiPlus className="w-3.5 h-3.5" /> Add a project
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div key={item.id} className={cardCls}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">
                  Project #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateContent((c) => {
                      c.projects.splice(idx, 1);
                    })
                  }
                  className="p-1 text-muted hover:text-red-600"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Project Name</label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.projects[idx].name = e.target.value;
                      })
                    }
                    placeholder="e.g., E-Commerce Analytics Dashboard"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Project Link (optional)</label>
                  <input
                    type="text"
                    value={item.link}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.projects[idx].link = e.target.value;
                      })
                    }
                    placeholder="https://github.com/..."
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>
                    Technologies (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={item.technologies.join(', ')}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.projects[idx].technologies = e.target.value
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean);
                      })
                    }
                    placeholder="React, Node.js, PostgreSQL"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Start Date (optional)</label>
                  <input
                    type="text"
                    value={item.startDate}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.projects[idx].startDate = e.target.value;
                      })
                    }
                    placeholder="Mar 2024"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>End Date (optional)</label>
                  <input
                    type="text"
                    value={item.endDate}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.projects[idx].endDate = e.target.value;
                      })
                    }
                    placeholder="Jun 2024"
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Description</label>
                  <textarea
                    rows={3}
                    value={item.description}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.projects[idx].description = e.target.value;
                      })
                    }
                    placeholder="What problem it solved and the measurable impact..."
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CertificationsEditor() {
  const { draft, updateContent } = useResumeEditorStore();
  if (!draft) return null;
  const items = draft.content.certifications;

  const addItem = () => {
    updateContent((c) => {
      c.certifications.push({
        id: generateClientId(),
        name: '',
        issuer: '',
        date: '',
        credentialId: '',
        link: '',
      });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Certifications</h2>
          <p className="text-xs text-muted mt-0.5">
            Add professional certifications, courses, or licenses.
          </p>
        </div>
        <button type="button" onClick={addItem} className={addBtnCls}>
          <FiPlus className="w-3.5 h-3.5" /> Add Certification
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted">No certifications added yet.</p>
          <button
            type="button"
            onClick={addItem}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline"
          >
            <FiPlus className="w-3.5 h-3.5" /> Add a certification
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div key={item.id} className={cardCls}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">
                  Certification #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateContent((c) => {
                      c.certifications.splice(idx, 1);
                    })
                  }
                  className="p-1 text-muted hover:text-red-600"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Certification Name</label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.certifications[idx].name = e.target.value;
                      })
                    }
                    placeholder="e.g., AWS Certified Solutions Architect"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Issuing Organization</label>
                  <input
                    type="text"
                    value={item.issuer}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.certifications[idx].issuer = e.target.value;
                      })
                    }
                    placeholder="e.g., Amazon Web Services"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Issue Date / Year</label>
                  <input
                    type="text"
                    value={item.date}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.certifications[idx].date = e.target.value;
                      })
                    }
                    placeholder="e.g., Aug 2024"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Credential ID (optional)</label>
                  <input
                    type="text"
                    value={item.credentialId}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.certifications[idx].credentialId = e.target.value;
                      })
                    }
                    placeholder="Optional ID"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Credential URL (optional)</label>
                  <input
                    type="text"
                    value={item.link}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.certifications[idx].link = e.target.value;
                      })
                    }
                    placeholder="https://..."
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LanguagesEditor() {
  const { draft, updateContent } = useResumeEditorStore();
  if (!draft) return null;
  const items = draft.content.languages;

  const addItem = () => {
    updateContent((c) => {
      c.languages.push({
        id: generateClientId(),
        language: '',
        proficiency: 'Fluent',
      });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Languages</h2>
          <p className="text-xs text-muted mt-0.5">
            Add languages you speak and write along with your proficiency.
          </p>
        </div>
        <button type="button" onClick={addItem} className={addBtnCls}>
          <FiPlus className="w-3.5 h-3.5" /> Add Language
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted">No languages added yet.</p>
          <button
            type="button"
            onClick={addItem}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline"
          >
            <FiPlus className="w-3.5 h-3.5" /> Add a language (e.g. Bengali,
            English)
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-subtle/35 p-3"
            >
              <input
                type="text"
                value={item.language}
                onChange={(e) =>
                  updateContent((c) => {
                    c.languages[idx].language = e.target.value;
                  })
                }
                placeholder="e.g., Bengali / English"
                className={inputCls}
              />
              <select
                value={item.proficiency}
                onChange={(e) =>
                  updateContent((c) => {
                    c.languages[idx].proficiency = e.target
                      .value as LanguageProficiency;
                  })
                }
                className="w-40 shrink-0 px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-zinc-400"
              >
                {LANGUAGE_PROFICIENCY_OPTIONS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  updateContent((c) => {
                    c.languages.splice(idx, 1);
                  })
                }
                className="p-2 text-muted hover:text-red-600 shrink-0"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ReferencesEditor() {
  const { draft, updateContent } = useResumeEditorStore();
  if (!draft) return null;
  const refs = draft.content.references;

  const addItem = () => {
    updateContent((c) => {
      c.references.availableOnRequest = false;
      c.references.items.push({
        id: generateClientId(),
        name: '',
        designation: '',
        organization: '',
        email: '',
        phone: '',
      });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">References</h2>
          <p className="text-xs text-muted mt-0.5">
            Standard in Bangladeshi CVs—add 1–2 academic or professional
            referees, or choose &ldquo;Available upon request&rdquo;.
          </p>
        </div>
        <button type="button" onClick={addItem} className={addBtnCls}>
          <FiPlus className="w-3.5 h-3.5" /> Add Referee
        </button>
      </div>

      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-surface-subtle/35 text-xs font-medium text-ink cursor-pointer">
        <input
          type="checkbox"
          checked={refs.availableOnRequest}
          onChange={(e) =>
            updateContent((c) => {
              c.references.availableOnRequest = e.target.checked;
            })
          }
          className="rounded border-border accent-zinc-900 dark:accent-zinc-100"
        />
        Display &ldquo;Available upon request.&rdquo; instead of listing referee
        details
      </label>

      {!refs.availableOnRequest &&
        (refs.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <p className="text-sm text-muted">No referees listed yet.</p>
            <button
              type="button"
              onClick={addItem}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline"
            >
              <FiPlus className="w-3.5 h-3.5" /> Add a referee
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {refs.items.map((item, idx) => (
              <div key={item.id} className={cardCls}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">
                    Referee #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateContent((c) => {
                        c.references.items.splice(idx, 1);
                      })
                    }
                    className="p-1 text-muted hover:text-red-600"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Referee Full Name</label>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        updateContent((c) => {
                          c.references.items[idx].name = e.target.value;
                        })
                      }
                      placeholder="e.g., Dr. Mahmudul Hasan"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Designation</label>
                    <input
                      type="text"
                      value={item.designation}
                      onChange={(e) =>
                        updateContent((c) => {
                          c.references.items[idx].designation = e.target.value;
                        })
                      }
                      placeholder="e.g., Professor / Engineering Manager"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Organization</label>
                    <input
                      type="text"
                      value={item.organization}
                      onChange={(e) =>
                        updateContent((c) => {
                          c.references.items[idx].organization = e.target.value;
                        })
                      }
                      placeholder="e.g., University of Dhaka"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Phone</label>
                    <input
                      type="tel"
                      value={item.phone}
                      onChange={(e) =>
                        updateContent((c) => {
                          c.references.items[idx].phone = e.target.value;
                        })
                      }
                      placeholder="+880 17XX-XXXXXX"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Email</label>
                    <input
                      type="email"
                      value={item.email}
                      onChange={(e) =>
                        updateContent((c) => {
                          c.references.items[idx].email = e.target.value;
                        })
                      }
                      placeholder="referee@organization.com"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}

export function CustomSectionEditor({ sectionId }: { sectionId: string }) {
  const { draft, updateContent, removeCustomSection } = useResumeEditorStore();
  if (!draft) return null;

  const sectionIndex = draft.content.customSections.findIndex(
    (s) => s.id === sectionId
  );
  if (sectionIndex === -1) return null;
  const section = draft.content.customSections[sectionIndex];

  const addItem = () => {
    updateContent((c) => {
      c.customSections[sectionIndex].items.push({
        id: generateClientId(),
        heading: '',
        subheading: '',
        date: '',
        description: '',
      });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Custom Section</h2>
          <p className="text-xs text-muted mt-0.5">
            Great for Publications, Awards, Extracurricular Activities, or
            Volunteering.
          </p>
        </div>
        <button
          type="button"
          onClick={() => removeCustomSection(sectionId)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-border text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
        >
          <FiTrash2 className="w-3.5 h-3.5" /> Delete Section
        </button>
      </div>

      <div>
        <label className={labelCls}>Section Title</label>
        <input
          type="text"
          value={section.title}
          onChange={(e) =>
            updateContent((c) => {
              c.customSections[sectionIndex].title = e.target.value;
            })
          }
          placeholder="e.g., Awards & Honors"
          className={inputCls}
        />
      </div>

      <div className="flex justify-end">
        <button type="button" onClick={addItem} className={addBtnCls}>
          <FiPlus className="w-3.5 h-3.5" /> Add Entry
        </button>
      </div>

      {section.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted">
            No entries in &ldquo;{section.title}&rdquo; yet.
          </p>
          <button
            type="button"
            onClick={addItem}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline"
          >
            <FiPlus className="w-3.5 h-3.5" /> Add first entry
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {section.items.map((item, idx) => (
            <div key={item.id} className={cardCls}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">
                  Entry #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateContent((c) => {
                      c.customSections[sectionIndex].items.splice(idx, 1);
                    })
                  }
                  className="p-1 text-muted hover:text-red-600"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Title / Heading</label>
                  <input
                    type="text"
                    value={item.heading}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.customSections[sectionIndex].items[idx].heading =
                          e.target.value;
                      })
                    }
                    placeholder="e.g., Champion — National Hackathon"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    Subtitle / Organization (optional)
                  </label>
                  <input
                    type="text"
                    value={item.subheading}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.customSections[sectionIndex].items[idx].subheading =
                          e.target.value;
                      })
                    }
                    placeholder="e.g., ICT Division"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Date / Year (optional)</label>
                  <input
                    type="text"
                    value={item.date}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.customSections[sectionIndex].items[idx].date =
                          e.target.value;
                      })
                    }
                    placeholder="e.g., 2024"
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Description</label>
                  <textarea
                    rows={3}
                    value={item.description}
                    onChange={(e) =>
                      updateContent((c) => {
                        c.customSections[sectionIndex].items[idx].description =
                          e.target.value;
                      })
                    }
                    placeholder="Brief details..."
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
