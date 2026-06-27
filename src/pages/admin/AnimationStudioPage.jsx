import { useEffect, useState, useRef } from 'react';
import {
  Clapperboard,
  Sparkles,
  Eye,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Edit3,
  Play,
  Check,
  Plus
} from 'lucide-react';
import { getAllSubjects, getAllChapters, getAllTopics } from '@/lib/queries/admin';
import { useGenerateAnimation } from '@/engine2/generator/useGenerateAnimation';
import { listAnimationsByTopic, publishAnimation, createDraftAnimation } from '@/engine2/data/animationsApi';
import { validateAnimSpec } from '@/engine2/schema/animSpec.schema';
import { AnimPlayer2 } from '@/engine2/renderer/AnimPlayer2';
import { toast } from '@/store/toastStore';
import { supabase } from '@/lib/supabase';

// Reusable Select-or-Add Dropdown Component (custom styled for premium feel with Bootstrap)
function CustomDropdownSelect({
  label,
  value,
  onChange,
  onSelect,
  onAdd,
  options = [],
  placeholder = '',
  disabled = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = options.filter(opt =>
    (opt.name || '').toLowerCase().includes((value || '').toLowerCase())
  );

  const exactMatch = options.some(opt =>
    (opt.name || '').toLowerCase() === (value || '').toLowerCase() ||
    String(opt.id).toLowerCase() === (value || '').toLowerCase()
  );

  return (
    <div className="position-relative" ref={containerRef} style={{ marginBottom: '16px' }}>
      <label className="d-block small fw-bold text-secondary mb-2 text-uppercase">
        {label}
      </label>
      <input
        type="text"
        disabled={disabled}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        className="form-control rounded-3 border-secondary-subtle px-3 py-2 text-dark"
        style={{ fontSize: '14px', opacity: disabled ? 0.5 : 1 }}
      />
      {isOpen && !disabled && (
        <div
          className="position-absolute start-0 end-0 mt-1 overflow-auto rounded-3 border border-secondary-subtle bg-white shadow py-1"
          style={{ maxHeight: '240px', zIndex: 1050 }}
        >
          {filtered.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onSelect(opt);
                setIsOpen(false);
              }}
              className="dropdown-item text-start px-3 py-2 text-dark bg-transparent border-0"
              style={{ fontSize: '14px' }}
            >
              {opt.name}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              const customVal = prompt(`Enter custom ${label || 'value'}:`);
              if (customVal && customVal.trim()) {
                onAdd(customVal.trim());
              }
              setIsOpen(false);
            }}
            className="dropdown-item text-start px-3 py-2 text-primary fw-bold border-top border-light bg-transparent border-0 d-flex align-items-center gap-2"
            style={{ fontSize: '14px' }}
          >
            <Plus className="h-3.5 w-3.5" /> Add custom {label || 'item'}...
          </button>

          {value && !exactMatch && (
            <button
              type="button"
              onClick={() => {
                onAdd(value.trim());
                setIsOpen(false);
              }}
              className="dropdown-item text-start px-3 py-2 text-primary fw-bold border-top border-light bg-transparent border-0 d-flex align-items-center gap-2"
              style={{ fontSize: '14px' }}
            >
              <Plus className="h-3.5 w-3.5" /> Add custom: "{value}"
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function AnimationStudioPage() {
  // Cascades loaded from DB
  const [dbSubjects, setDbSubjects] = useState([]);
  const [dbChapters, setDbChapters] = useState([]);
  const [dbTopics, setDbTopics] = useState([]);

  // Local classes state (represented as static options, but can be added to)
  const [classesList, setClassesList] = useState(['9', '10', '11', '12']);

  // Active inputs
  const [classInput, setClassInput] = useState(() => localStorage.getItem('studio_classInput') || '');
  const [subjectInput, setSubjectInput] = useState(() => localStorage.getItem('studio_subjectInput') || '');
  const [chapterInput, setChapterInput] = useState(() => localStorage.getItem('studio_chapterInput') || '');
  const [topicInput, setTopicInput] = useState(() => localStorage.getItem('studio_topicInput') || '');

  // Resolved IDs
  const [resolvedSubjectId, setResolvedSubjectId] = useState(() => localStorage.getItem('studio_resolvedSubjectId') || '');
  const [resolvedChapterId, setResolvedChapterId] = useState(() => localStorage.getItem('studio_resolvedChapterId') || '');
  const [resolvedTopicId, setResolvedTopicId] = useState(() => localStorage.getItem('studio_resolvedTopicId') || '');

  // Generation options
  const [provider, setProvider] = useState(() => localStorage.getItem('studio_provider') || 'gemini'); // 'gemini' | 'groq'
  const [customPrompt, setCustomPrompt] = useState(() => localStorage.getItem('studio_customPrompt') || '');
  const [checkpoint, setCheckpoint] = useState('');

  // Animations list and editor state
  const [rows, setRows] = useState([]);
  const [loadingRows, setLoadingRows] = useState(false);
  const [previewRowId, setPreviewRowId] = useState(() => localStorage.getItem('studio_previewRowId') || null);
  const [publishingId, setPublishingId] = useState(null);
  const [jsonText, setJsonText] = useState('');
  const [validationErrors, setValidationErrors] = useState(null);
  const [unsavedSpec, setUnsavedSpec] = useState(() => {
    try {
      const stored = localStorage.getItem('studio_unsavedSpec');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [unsavedModel, setUnsavedModel] = useState(() => localStorage.getItem('studio_unsavedModel') || '');

  // HTML/CSS/JS Code Editor States
  const [activeTab, setActiveTab] = useState('html'); // 'html' | 'css' | 'js' | 'narration'
  const [editorHtml, setEditorHtml] = useState('');
  const [editorCss, setEditorCss] = useState('');
  const [editorJs, setEditorJs] = useState('');
  const [editorNarrationEn, setEditorNarrationEn] = useState('');
  const [editorNarrationUr, setEditorNarrationUr] = useState('');

  const { generate, loading: generating, error: genError } = useGenerateAnimation();

  // Persist selections to localStorage
  useEffect(() => {
    localStorage.setItem('studio_classInput', classInput);
    localStorage.setItem('studio_subjectInput', subjectInput);
    localStorage.setItem('studio_chapterInput', chapterInput);
    localStorage.setItem('studio_topicInput', topicInput);
    localStorage.setItem('studio_resolvedSubjectId', resolvedSubjectId);
    localStorage.setItem('studio_resolvedChapterId', resolvedChapterId);
    localStorage.setItem('studio_resolvedTopicId', resolvedTopicId);
    localStorage.setItem('studio_provider', provider);
    localStorage.setItem('studio_customPrompt', customPrompt);
  }, [classInput, subjectInput, chapterInput, topicInput, resolvedSubjectId, resolvedChapterId, resolvedTopicId, provider, customPrompt]);

  // Persist generated/preview state to localStorage
  useEffect(() => {
    if (unsavedSpec) {
      localStorage.setItem('studio_unsavedSpec', JSON.stringify(unsavedSpec));
    } else {
      localStorage.removeItem('studio_unsavedSpec');
    }
    localStorage.setItem('studio_unsavedModel', unsavedModel);
    if (previewRowId) {
      localStorage.setItem('studio_previewRowId', previewRowId);
    } else {
      localStorage.removeItem('studio_previewRowId');
    }
  }, [unsavedSpec, unsavedModel, previewRowId]);

  // Load classes cache and DB subjects
  useEffect(() => {
    try {
      const cls = JSON.parse(localStorage.getItem('learnvis_custom_classes') || '[]');
      if (cls.length > 0) {
        setClassesList(prev => [...new Set([...prev, ...cls])]);
      }
    } catch (e) {
      console.error(e);
    }

    getAllSubjects().then(({ data, error }) => {
      if (error) toast.error(error.message);
      else setDbSubjects(data ?? []);
    });
  }, []);

  // Fetch chapters when subject is resolved
  useEffect(() => {
    if (!resolvedSubjectId) {
      setDbChapters([]);
      return;
    }
    getAllChapters(resolvedSubjectId).then(({ data, error }) => {
      if (error) toast.error(error.message);
      else setDbChapters(data ?? []);
    });
  }, [resolvedSubjectId]);

  // Fetch topics when chapter is resolved
  useEffect(() => {
    if (!resolvedChapterId) {
      setDbTopics([]);
      return;
    }
    getAllTopics(resolvedChapterId).then(({ data, error }) => {
      if (error) toast.error(error.message);
      else setDbTopics(data ?? []);
    });
  }, [resolvedChapterId]);

  // Load animation drafts when topic is resolved
  useEffect(() => {
    if (!resolvedTopicId) {
      setRows([]);
      setPreviewRowId(null);
      setJsonText('');
      setValidationErrors(null);
      return;
    }
    loadRows(resolvedTopicId);
    setPreviewRowId(null);
    setJsonText('');
    setValidationErrors(null);
  }, [resolvedTopicId]);

  async function loadRows(tid) {
    setLoadingRows(true);
    const { data, error } = await listAnimationsByTopic(tid);
    setLoadingRows(false);
    if (error) {
      toast.error(error.message);
      setRows([]);
      return;
    }
    setRows((data ?? []).filter((r) => r.status === 'published'));
  }

  // Option lists formatted for CustomDropdownSelect
  const classOptions = classesList.map(c => ({ id: c, name: String(c) }));

  const subjectOptions = dbSubjects
    .filter(s => String(s.class_level) === String(classInput))
    .map(s => ({ id: s.id, name: s.name }));

  const chapterOptions = dbChapters
    .map(c => ({ id: c.id, name: c.title }));

  const topicOptions = dbTopics
    .map(t => ({ id: t.id, name: t.title }));

  // Add handlers
  function handleAddClass(val) {
    const numeric = val.replace(/[^0-9]/g, '');
    if (!numeric) {
      toast.error('Class level must be a number.');
      return;
    }
    if (!classesList.includes(numeric)) {
      const updated = [...classesList, numeric];
      setClassesList(updated);
      localStorage.setItem('learnvis_custom_classes', JSON.stringify(updated));
    }
    setClassInput(numeric);
    setSubjectInput('');
    setChapterInput('');
    setTopicInput('');
    setResolvedSubjectId('');
    setResolvedChapterId('');
    setResolvedTopicId('');
  }

  async function handleAddSubject(val) {
    if (!classInput) {
      toast.error('Please select a class first.');
      return;
    }
    const { data, error } = await supabase
      .from('subjects')
      .insert({ name: val, class_level: Number(classInput), is_active: true })
      .select()
      .single();

    if (error) {
      toast.error(`Database error: ${error.message}`);
      return;
    }

    setDbSubjects(prev => [...prev, data]);
    setSubjectInput(data.name);
    setResolvedSubjectId(data.id);
    toast.success(`Subject "${val}" saved to Supabase.`);
  }

  async function handleAddChapter(val) {
    if (!resolvedSubjectId) {
      toast.error('Please select a subject first.');
      return;
    }
    const { data, error } = await supabase
      .from('chapters')
      .insert({ title: val, subject_id: resolvedSubjectId, is_active: true })
      .select()
      .single();

    if (error) {
      toast.error(`Database error: ${error.message}`);
      return;
    }

    setDbChapters(prev => [...prev, data]);
    setChapterInput(data.title);
    setResolvedChapterId(data.id);
    toast.success(`Chapter "${val}" saved to Supabase.`);
  }

  async function handleAddTopic(val) {
    if (!resolvedChapterId) {
      toast.error('Please select a chapter first.');
      return;
    }
    const { data, error } = await supabase
      .from('topics')
      .insert({
        title: val,
        chapter_id: resolvedChapterId,
        explanation: `Interactive animation lessons detailing ${val}.`,
        duration_secs: 60
      })
      .select()
      .single();

    if (error) {
      toast.error(`Database error: ${error.message}`);
      return;
    }

    setDbTopics(prev => [...prev, data]);
    setTopicInput(data.title);
    setResolvedTopicId(data.id);
    toast.success(`Topic "${val}" saved to Supabase.`);
  }

  async function handleGenerate() {
    if (!resolvedTopicId) return;
    setValidationErrors(null);

    setCheckpoint('Initiating query to ' + (provider === 'gemini' ? 'Gemini API' : 'Groq API') + '...');
    const timer1 = setTimeout(() => setCheckpoint('Retrieving context and applying custom prompt constraints...'), 2000);
    const timer2 = setTimeout(() => setCheckpoint('Awaiting spec generation from AI model...'), 4500);
    const timer3 = setTimeout(() => setCheckpoint('Running validation checks against schema...'), 9000);

    const res = await generate(resolvedTopicId, {
      provider,
      customPrompt: customPrompt.trim() || undefined
    });

    clearTimeout(timer1);
    clearTimeout(timer2);
    clearTimeout(timer3);
    setCheckpoint('');

    if (res?.error) {
      toast.error(`Generation failed: ${res.error}`);
      return;
    }

    toast.success('Animation generated successfully. Preview it below, then click Save Draft to persist.');
    if (res.spec) {
      setUnsavedSpec(res.spec);
      setUnsavedModel(res.model || 'ai-generation');
      setPreviewRowId('unsaved');
      setJsonText(JSON.stringify(res.spec, null, 2));
    }
  }

  function handleSelectPreview(row) {
    setUnsavedSpec(null);
    setPreviewRowId(row.id);
    setJsonText(JSON.stringify(row.spec, null, 2));
    setValidationErrors(null);
  }

  function handleUpdatePreview() {
    if (previewRow?.spec?.type === 'html_css_js' || previewRow?.spec?.html !== undefined || !jsonText.trim()) {
      const updatedSpec = {
        type: 'html_css_js',
        meta: previewRow?.spec?.meta || { title: { en: topicInput, ur: '' } },
        html: editorHtml,
        css: editorCss,
        javascript: editorJs,
        narration: {
          en: editorNarrationEn,
          ur: editorNarrationUr
        }
      };
      
      setJsonText(JSON.stringify(updatedSpec, null, 2));
      setValidationErrors(null);
      
      if (previewRowId === 'unsaved') {
        setUnsavedSpec(updatedSpec);
      } else {
        setRows((prev) =>
          prev.map((r) => (r.id === previewRowId ? { ...r, spec: updatedSpec } : r))
        );
      }
      toast.success('Preview updated.');
      return;
    }

    try {
      const parsed = JSON.parse(jsonText);
      const val = validateAnimSpec(parsed);
      if (!val.valid) {
        setValidationErrors(val.errors);
        toast.error('Validation errors found in specification.');
        return;
      }
      setValidationErrors(null);
      if (previewRowId === 'unsaved') {
        setUnsavedSpec(parsed);
      } else {
        setRows((prev) =>
          prev.map((r) => (r.id === previewRowId ? { ...r, spec: parsed } : r))
        );
      }
      toast.success('Preview specification updated.');
    } catch (e) {
      toast.error(`JSON Parsing failed: ${e.message}`);
    }
  }

  async function handleSaveDraft() {
    if (!previewRowId || !resolvedTopicId) return;
    try {
      let parsed;
      if (previewRow?.spec?.type === 'html_css_js' || previewRow?.spec?.html !== undefined) {
        parsed = {
          type: 'html_css_js',
          meta: previewRow?.spec?.meta || { title: { en: topicInput, ur: '' } },
          html: editorHtml,
          css: editorCss,
          javascript: editorJs,
          narration: {
            en: editorNarrationEn,
            ur: editorNarrationUr
          }
        };
      } else {
        parsed = JSON.parse(jsonText);
        const val = validateAnimSpec(parsed);
        if (!val.valid) {
          toast.error('Cannot save invalid draft.');
          return;
        }
      }

      const model = previewRowId === 'unsaved'
        ? unsavedModel
        : (rows.find(r => r.id === previewRowId)?.model_version ?? 'manual-edit');
      const { data, error } = await createDraftAnimation(resolvedTopicId, parsed, model);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success('Draft saved successfully');
      setUnsavedSpec(null);
      await loadRows(resolvedTopicId);
      if (data?.id) {
        handleSelectPreview(data);
      }
    } catch (e) {
      toast.error(`JSON Error: ${e.message}`);
    }
  }

  async function handlePublishDirect() {
    if (!resolvedTopicId) return;

    let specToPublish;
    if (previewRow?.spec?.type === 'html_css_js' || previewRow?.spec?.html !== undefined || previewRowId === 'unsaved') {
      specToPublish = {
        type: 'html_css_js',
        meta: previewRow?.spec?.meta || { title: { en: topicInput, ur: '' } },
        html: editorHtml,
        css: editorCss,
        javascript: editorJs,
        narration: {
          en: editorNarrationEn,
          ur: editorNarrationUr
        }
      };
    } else {
      try {
        specToPublish = JSON.parse(jsonText);
      } catch (e) {
        toast.error('Failed to parse JSON specification.');
        return;
      }
    }

    setPublishingId('direct');
    
    // Demote currently published animations for this topic
    const { error: demoteError } = await supabase
      .from('animations')
      .update({ status: 'draft' })
      .eq('topic_id', resolvedTopicId)
      .eq('status', 'published');

    if (demoteError) {
      toast.error(`Failed to Demote: ${demoteError.message}`);
      setPublishingId(null);
      return;
    }

    // Insert new published animation directly
    const model = previewRowId === 'unsaved' ? unsavedModel : 'manual-edit';
    const { data, error } = await supabase
      .from('animations')
      .insert({
        topic_id: resolvedTopicId,
        spec: specToPublish,
        status: 'published',
        model: model
      })
      .select()
      .single();

    setPublishingId(null);
    if (error) {
      toast.error(`Failed to publish: ${error.message}`);
      return;
    }

    toast.success('Animation published directly to students!');
    setUnsavedSpec(null);
    setPreviewRowId(data.id);
    await loadRows(resolvedTopicId);
  }

  async function handlePublish(rowId) {
    if (previewRow?.spec?.type === 'html_css_js' || previewRow?.spec?.html !== undefined) {
      await handlePublishDirect();
      return;
    }

    setPublishingId(rowId);
    const activeRow = rowId === 'unsaved'
      ? { id: 'unsaved', spec: unsavedSpec }
      : rows.find((r) => r.id === rowId);

    if (!activeRow) {
      setPublishingId(null);
      return;
    }

    let targetId = rowId;
    // If trying to publish an unsaved generation, save it as a draft first!
    if (rowId === 'unsaved') {
      const model = unsavedModel || 'ai-generation';
      const { data, error } = await createDraftAnimation(resolvedTopicId, activeRow.spec, model);
      if (error) {
        toast.error(`Failed to auto-save draft before publishing: ${error.message}`);
        setPublishingId(null);
        return;
      }
      targetId = data.id;
      setUnsavedSpec(null);
      await loadRows(resolvedTopicId);
    }

    const { error } = await publishAnimation(targetId, resolvedTopicId);
    setPublishingId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Animation published to students.');
    await loadRows(resolvedTopicId);
  }

  const previewRow = previewRowId === 'unsaved'
    ? { id: 'unsaved', spec: unsavedSpec, model_version: unsavedModel || 'unsaved-ai-generation' }
    : (rows.find((r) => r.id === previewRowId) ?? null);

  useEffect(() => {
    if (previewRow?.spec) {
      const s = previewRow.spec;
      setEditorHtml(s.html || '');
      setEditorCss(s.css || '');
      setEditorJs(s.javascript || s.js || '');
      setEditorNarrationEn(s.narration?.en || '');
      setEditorNarrationUr(s.narration?.ur || '');
    } else {
      setEditorHtml('');
      setEditorCss('');
      setEditorJs('');
      setEditorNarrationEn('');
      setEditorNarrationUr('');
    }
  }, [previewRowId, previewRow]);

  // New states for global animations list
  const [allAnimations, setAllAnimations] = useState([]);
  const [loadingAllAnims, setLoadingAllAnims] = useState(false);

  useEffect(() => {
    fetchAllAnimations();
  }, []);

  async function fetchAllAnimations() {
    setLoadingAllAnims(true);
    const { data, error } = await supabase
      .from('animations')
      .select('id, topic_id, spec, status, model, created_at, topic:topics(id, title, chapter:chapters(id, title, subject:subjects(id, name, class_level)))')
      .eq('status', 'published')
      .order('created_at', { ascending: false });
    setLoadingAllAnims(false);
    if (error) {
      console.error('Failed to fetch global animations:', error.message);
    } else {
      setAllAnimations(data ?? []);
    }
  }

  // Helper to load an animation from the gallery directly into the editor/player cascade
  async function loadExistingAnimationIntoCascade(anim) {
    if (!anim?.topic) {
      toast.error('Animation topic details missing.');
      return;
    }
    const topic = anim.topic;
    const chapter = topic.chapter;
    const subject = chapter?.subject;

    if (subject) {
      setClassInput(String(subject.class_level || ''));
      setSubjectInput(subject.name || '');
      setResolvedSubjectId(subject.id);
    }
    if (chapter) {
      setChapterInput(chapter.title || '');
      setResolvedChapterId(chapter.id);
    }
    setTopicInput(topic.title || '');
    setResolvedTopicId(topic.id);

    setPreviewRowId(anim.id);
    setJsonText(JSON.stringify(anim.spec, null, 2));
    setValidationErrors(null);
    toast.success(`Loaded animation for "${topic.title}"`);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h3 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
            <Clapperboard className="text-primary" style={{ width: '28px', height: '28px' }} /> Animation Studio Engine
          </h1>
          <p className="text-muted small mb-0">
            Generate, validate, edit, and publish topic animations using Gemini & Groq.
          </p>
        </div>
      </div>

      <div className="row g-4">
        {/* Left Column: Selector & Generator configurations */}
        <div className="col-lg-4">
          <div className="card shadow-sm border border-light-subtle rounded-3 p-4 mb-4 bg-white">
            <h3 className="h5 fw-bold text-dark border-bottom pb-2 mb-3">
              1. Select or Add Topic
            </h3>

            <div className="mb-3">
              <CustomDropdownSelect
                label="Class Level"
                value={classInput}
                onChange={(val) => {
                  setClassInput(val);
                  setSubjectInput('');
                  setChapterInput('');
                  setTopicInput('');
                  setResolvedSubjectId('');
                  setResolvedChapterId('');
                  setResolvedTopicId('');
                }}
                onSelect={(opt) => {
                  setClassInput(opt.id);
                  setSubjectInput('');
                  setChapterInput('');
                  setTopicInput('');
                  setResolvedSubjectId('');
                  setResolvedChapterId('');
                  setResolvedTopicId('');
                }}
                onAdd={handleAddClass}
                options={classOptions}
                placeholder="Click to select or type class level..."
              />

              <CustomDropdownSelect
                label="Subject"
                value={subjectInput}
                disabled={!classInput}
                onChange={(val) => {
                  setSubjectInput(val);
                  setChapterInput('');
                  setTopicInput('');
                  setResolvedSubjectId('');
                  setResolvedChapterId('');
                  setResolvedTopicId('');
                }}
                onSelect={(opt) => {
                  setSubjectInput(opt.name);
                  setResolvedSubjectId(opt.id);
                  setChapterInput('');
                  setTopicInput('');
                  setResolvedChapterId('');
                  setResolvedTopicId('');
                }}
                onAdd={handleAddSubject}
                options={subjectOptions}
                placeholder="Click to select or type subject name..."
              />

              <CustomDropdownSelect
                label="Chapter / Subtopic"
                value={chapterInput}
                disabled={!resolvedSubjectId}
                onChange={(val) => {
                  setChapterInput(val);
                  setTopicInput('');
                  setResolvedChapterId('');
                  setResolvedTopicId('');
                }}
                onSelect={(opt) => {
                  setChapterInput(opt.name);
                  setResolvedChapterId(opt.id);
                  setTopicInput('');
                  setResolvedTopicId('');
                }}
                onAdd={handleAddChapter}
                options={chapterOptions}
                placeholder="Click to select or type chapter title..."
              />

              <CustomDropdownSelect
                label="Topic"
                value={topicInput}
                disabled={!resolvedChapterId}
                onChange={(val) => {
                  setTopicInput(val);
                  setResolvedTopicId('');
                }}
                onSelect={(opt) => {
                  setTopicInput(opt.name);
                  setResolvedTopicId(opt.id);
                }}
                onAdd={handleAddTopic}
                options={topicOptions}
                placeholder="Click to select or type topic title..."
              />
            </div>

            <h3 className="h5 fw-bold text-dark border-bottom pb-2 pt-2 mb-3">
              2. Generator Options
            </h3>

            <div className="d-flex flex-column gap-3">
              <div>
                <label className="form-label text-uppercase text-secondary small fw-bold mb-2">AI Provider</label>
                <div className="btn-group w-100 p-1 bg-light rounded-3 border border-light-subtle">
                  <button
                    type="button"
                    onClick={() => setProvider('gemini')}
                    className={`btn btn-sm rounded-2 ${
                      provider === 'gemini'
                        ? 'btn-light border shadow-sm fw-bold'
                        : 'btn-light text-secondary border-0 bg-transparent'
                    }`}
                  >
                    Gemini API
                  </button>
                  <button
                    type="button"
                    onClick={() => setProvider('groq')}
                    className={`btn btn-sm rounded-2 ${
                      provider === 'groq'
                        ? 'btn-light border shadow-sm fw-bold'
                        : 'btn-light text-secondary border-0 bg-transparent'
                    }`}
                  >
                    Groq Llama 3
                  </button>
                </div>
              </div>

              <div>
                <label className="form-label text-uppercase text-secondary small fw-bold mb-2">Custom Prompt Instructions</label>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  rows={4}
                  placeholder="Describe how the animation should behave (e.g. Rutherford scattering)..."
                  className="form-control rounded-3"
                  style={{ fontSize: '14px' }}
                />
              </div>

              <button
                type="button"
                disabled={generating || !resolvedTopicId}
                onClick={handleGenerate}
                className="btn btn-primary w-100 py-2.5 rounded-3 fw-bold d-flex align-items-center justify-content-center gap-2"
              >
                {generating ? (
                  <>
                    <Loader2 className="spinner-border spinner-border-sm animate-spin" style={{ width: '1rem', height: '1rem' }} />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles style={{ width: '16px', height: '16px' }} />
                    Generate Animation
                  </>
                )}
              </button>
            </div>

            {generating && checkpoint && (
              <div className="alert alert-info mt-3 py-2 px-3 rounded-3 d-flex align-items-center gap-2 border-0" style={{ fontSize: '13px' }}>
                <Loader2 className="spinner-border spinner-border-sm animate-spin text-info" style={{ width: '1rem', height: '1rem' }} />
                <p className="mb-0 fw-semibold leading-tight">{checkpoint}</p>
              </div>
            )}
          </div>
        </div>

        {/* Center/Right Columns: Interactive Preview, Roster, & Editor */}
        <div className="col-lg-8">
          {/* Active spec details and preview player */}
          {resolvedTopicId ? (
            <div className="card shadow-sm border border-light-subtle rounded-3 p-4 mb-4 bg-white">
              <div className="d-flex align-items-center justify-content-between border-bottom pb-3 mb-3">
                <h3 className="h5 fw-bold text-dark mb-0">
                  3. Animation Preview & Roster
                </h3>
                <span className="badge bg-light text-secondary border">
                  {rows.length} animation drafts
                </span>
              </div>

              {/* Roster of drafts */}
              {loadingRows ? (
                <div className="py-4 d-flex justify-content-center text-secondary small gap-2">
                  <Loader2 className="spinner-border spinner-border-sm animate-spin" style={{ width: '1rem', height: '1rem' }} /> Loading drafts...
                </div>
              ) : rows.length === 0 ? (
                <div className="py-5 text-center text-secondary border border-dashed rounded-3">
                  No animation drafts found for this topic. Use the generator to create one.
                </div>
              ) : (
                <div className="d-flex flex-column gap-2 mb-4">
                  {rows.map((row) => {
                    const isPreview = row.id === previewRowId;
                    const isPublished = row.status === 'published';
                    return (
                      <div
                        key={row.id}
                        className={`d-flex align-items-center justify-content-between p-3 rounded-3 border transition-all ${
                          isPreview
                            ? 'bg-light border-primary'
                            : 'bg-white border-light-subtle hover-border-primary'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-uppercase text-secondary small fw-bold mb-0" style={{ fontSize: '11px' }}>
                            Model: {row.model_version ?? 'manual-edit'}
                          </p>
                          <p className="small fw-semibold text-dark mb-0 text-truncate mt-0.5">
                            ID: {row.id.slice(0, 8)}...
                          </p>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSelectPreview(row)}
                            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2"
                          >
                            <Eye className="h-3.5 w-3.5" /> Preview & Edit
                          </button>
                          <button
                            type="button"
                            disabled={publishingId === row.id || isPublished}
                            onClick={() => handlePublish(row.id)}
                            className={`btn btn-sm d-flex align-items-center gap-2 ${
                              isPublished
                                ? 'btn-outline-success disabled'
                                : 'btn-primary'
                            }`}
                          >
                            {publishingId === row.id ? (
                              <Loader2 className="spinner-border spinner-border-sm animate-spin" style={{ width: '0.8rem', height: '0.8rem' }} />
                            ) : isPublished ? (
                              <>
                                <Check className="h-3.5 w-3.5" /> Published
                              </>
                            ) : (
                              'Publish'
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Preview Player */}
              {previewRow && (
                <div className="d-flex flex-column gap-4">
                  <div className="w-100">
                    <AnimPlayer2 spec={previewRow.spec} />
                  </div>

                  {/* Side-by-Side Code Editor */}
                  <div className="d-flex flex-column gap-3">
                    <div className="d-flex align-items-center justify-content-between">
                      <h4 className="h6 fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                        <Edit3 className="text-primary" style={{ width: '16px', height: '16px' }} /> 
                        {previewRow?.spec?.type === 'html_css_js' || previewRow?.spec?.html !== undefined 
                          ? 'Animation Code Editor' 
                          : 'Live JSON Specification Editor'}
                      </h4>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          onClick={handleUpdatePreview}
                          className="btn btn-sm btn-primary d-flex align-items-center gap-2"
                        >
                          <RefreshCw className="h-3 w-3" /> Update Preview
                        </button>
                        {(previewRow?.spec?.type === 'html_css_js' || previewRow?.spec?.html !== undefined) ? (
                          <button
                            type="button"
                            disabled={publishingId === 'direct'}
                            onClick={handlePublishDirect}
                            className="btn btn-sm btn-success d-flex align-items-center gap-2"
                          >
                            {publishingId === 'direct' ? (
                              <Loader2 className="spinner-border spinner-border-sm animate-spin" style={{ width: '0.8rem', height: '0.8rem' }} />
                            ) : (
                              'Publish to Students'
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSaveDraft}
                            className="btn btn-sm btn-outline-secondary"
                          >
                            Save Draft
                          </button>
                        )}
                      </div>
                    </div>

                    {(previewRow?.spec?.type === 'html_css_js' || previewRow?.spec?.html !== undefined) ? (
                      <div className="border rounded-3 p-3 bg-light">
                        {/* Editor tabs */}
                        <ul className="nav nav-pills mb-3 border-bottom pb-2 gap-2" id="code-tabs" style={{ border: 'none' }}>
                          <li className="nav-item">
                            <button
                              type="button"
                              onClick={() => setActiveTab('html')}
                              className={`btn btn-sm px-3 ${activeTab === 'html' ? 'btn-dark' : 'btn-outline-secondary'}`}
                            >
                              HTML
                            </button>
                          </li>
                          <li className="nav-item">
                            <button
                              type="button"
                              onClick={() => setActiveTab('css')}
                              className={`btn btn-sm px-3 ${activeTab === 'css' ? 'btn-dark' : 'btn-outline-secondary'}`}
                            >
                              CSS Styles
                            </button>
                          </li>
                          <li className="nav-item">
                            <button
                              type="button"
                              onClick={() => setActiveTab('js')}
                              className={`btn btn-sm px-3 ${activeTab === 'js' ? 'btn-dark' : 'btn-outline-secondary'}`}
                            >
                              JavaScript Logic
                            </button>
                          </li>
                          <li className="nav-item">
                            <button
                              type="button"
                              onClick={() => setActiveTab('narration')}
                              className={`btn btn-sm px-3 ${activeTab === 'narration' ? 'btn-dark' : 'btn-outline-secondary'}`}
                            >
                              Narration (EN / UR)
                            </button>
                          </li>
                        </ul>

                        {/* Editor panel */}
                        <div className="tab-content">
                          {activeTab === 'html' && (
                            <div>
                              <label className="form-label text-uppercase text-secondary small fw-bold mb-1">Body HTML markup (Bootstrap 5 supported)</label>
                              <textarea
                                value={editorHtml}
                                onChange={(e) => setEditorHtml(e.target.value)}
                                rows={10}
                                className="form-control font-mono text-white p-3 rounded-3 bg-dark"
                                style={{ fontSize: '13px' }}
                                placeholder="<!-- Visual elements e.g. <div class='circuit'>... -->"
                              />
                            </div>
                          )}
                          {activeTab === 'css' && (
                            <div>
                              <label className="form-label text-uppercase text-secondary small fw-bold mb-1">CSS Stylesheet</label>
                              <textarea
                                value={editorCss}
                                onChange={(e) => setEditorCss(e.target.value)}
                                rows={10}
                                className="form-control font-mono text-white p-3 rounded-3 bg-dark"
                                style={{ fontSize: '13px' }}
                                placeholder="/* Custom styling and animations */"
                              />
                            </div>
                          )}
                          {activeTab === 'js' && (
                            <div>
                              <label className="form-label text-uppercase text-secondary small fw-bold mb-1">JavaScript Code</label>
                              <textarea
                                value={editorJs}
                                onChange={(e) => setEditorJs(e.target.value)}
                                rows={10}
                                className="form-control font-mono text-white p-3 rounded-3 bg-dark"
                                style={{ fontSize: '13px' }}
                                placeholder="// Interaction logic, event listeners, play/pause controls"
                              />
                            </div>
                          )}
                          {activeTab === 'narration' && (
                            <div className="d-flex flex-column gap-3">
                              <div>
                                <label className="form-label text-uppercase text-secondary small fw-bold mb-1">Narration (English)</label>
                                <textarea
                                  value={editorNarrationEn}
                                  onChange={(e) => setEditorNarrationEn(e.target.value)}
                                  rows={3}
                                  className="form-control text-dark p-3 rounded-3 bg-white"
                                  style={{ fontSize: '14px' }}
                                  placeholder="Explain the simulation in English..."
                                />
                              </div>
                              <div>
                                <label className="form-label text-uppercase text-secondary small fw-bold mb-1">Narration (Urdu)</label>
                                <textarea
                                  value={editorNarrationUr}
                                  onChange={(e) => setEditorNarrationUr(e.target.value)}
                                  rows={3}
                                  className="form-control text-dark p-3 rounded-3 bg-white font-urdu"
                                  style={{ fontSize: '16px', direction: 'rtl' }}
                                  placeholder="وضاحت یہاں اردو میں تحریر کریں..."
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <textarea
                        value={jsonText}
                        onChange={(e) => setJsonText(e.target.value)}
                        rows={12}
                        className="form-control font-mono text-white p-3 rounded-3 bg-dark"
                        style={{ fontSize: '12px' }}
                        placeholder='{ "version": "2.0", ... }'
                      />
                    )}

                    {validationErrors && (
                      <div className="alert alert-danger p-3 rounded-3 font-mono" style={{ fontSize: '12px' }}>
                        <p className="fw-bold mb-1">Specification validation failed:</p>
                        <pre className="mb-0 text-wrap">{JSON.stringify(validationErrors, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-5 bg-white border border-dashed rounded-3 d-flex flex-column align-items-center justify-content-center text-center p-4 shadow-sm">
              <Clapperboard className="text-secondary opacity-50 mb-3" style={{ width: '48px', height: '48px' }} />
              <h3 className="h6 fw-bold text-dark">No Topic Selected</h3>
              <p className="text-muted small max-w-xs mb-0">
                Select or type a class, subject, chapter, and topic on the left to begin generating or editing animations.
              </p>
            </div>
          )}
        </div>
      </div>
      <style>{`
        .hover-border-primary:hover {
          border-color: #7c3aed !important;
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.08);
        }
        .btn-primary {
          background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%) !important;
          border: none !important;
          box-shadow: 0 4px 14px rgba(124, 58, 237, 0.3) !important;
          transition: transform 0.2s, box-shadow 0.2s !important;
        }
        .btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(124, 58, 237, 0.4) !important;
        }
        .btn-primary:active {
          transform: translateY(0);
        }
        .card {
          border: 1px solid rgba(124, 58, 237, 0.1) !important;
          border-radius: 16px !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03) !important;
          background: #ffffff !important;
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .form-control {
          border: 1px solid #e2e8f0 !important;
          border-radius: 12px !important;
          transition: border-color 0.2s, box-shadow 0.2s !important;
        }
        .form-control:focus {
          border-color: #a78bfa !important;
          box-shadow: 0 0 0 0.25rem rgba(167, 139, 250, 0.25) !important;
        }
        .dropdown-item {
          transition: background-color 0.15s, color 0.15s !important;
          border-radius: 8px !important;
        }
        .dropdown-item:hover {
          background-color: #f3e8ff !important;
          color: #6b21a8 !important;
        }
        .badge {
          font-weight: 600 !important;
          border-radius: 8px !important;
        }
        .form-label {
          letter-spacing: 0.05em;
        }
      `}</style>
    </div>
  );
}
