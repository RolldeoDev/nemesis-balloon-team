'use client';

// ========================================
// Salt Lake Soaring - Blurbs Management Client
// ========================================

import { useState, useEffect } from 'react';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Textarea,
  useToast,
} from '@/components/admin';
import { cn } from '@/lib/utils';
import { PAGE_CONFIGS, type BlurbSection, getAllBlurbKeys } from '@/lib/config/blurbs';

// ========================================
// Types
// ========================================

type BlurbsData = Record<string, string>;

// ========================================
// Component
// ========================================

export default function BlurbsClient() {
  const { showToast } = useToast();

  // State
  const [blurbs, setBlurbs] = useState<BlurbsData>({});
  const [hiddenBlurbs, setHiddenBlurbs] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activePageId, setActivePageId] = useState<string>(PAGE_CONFIGS[0].id);
  const [hasChanges, setHasChanges] = useState(false);
  const [togglingBlurbKey, setTogglingBlurbKey] = useState<string | null>(null);

  // Get active page config
  const activePage = PAGE_CONFIGS.find(p => p.id === activePageId) || PAGE_CONFIGS[0];

  // Load blurbs on mount
  useEffect(() => {
    const loadBlurbs = async () => {
      try {
        const response = await fetch('/api/admin/settings');
        if (!response.ok) {
          throw new Error('Failed to load blurbs');
        }
        const data = await response.json();

        // Filter to blurb values and visibility flags separately
        const blurbData: BlurbsData = {};
        const hidden = new Set<string>();

        for (const [key, value] of Object.entries(data)) {
          if (key.startsWith('blurb_') && typeof value === 'string') {
            if (key.endsWith('_hidden')) {
              // Track hidden state
              if (value === 'true') {
                const blurbKey = key.replace('_hidden', '');
                hidden.add(blurbKey);
              }
            } else {
              blurbData[key] = value;
            }
          }
        }

        setBlurbs(blurbData);
        setHiddenBlurbs(hidden);
      } catch {
        showToast('error', 'Failed to load blurbs');
      } finally {
        setIsLoading(false);
      }
    };
    loadBlurbs();
  }, [showToast]);

  const handleSave = async () => {
    setIsSaving(true);

    try {
      // Send all blurb keys and visibility settings
      const payload: Record<string, string> = {};

      // Add blurb text values
      for (const [key, value] of Object.entries(blurbs)) {
        if (key.startsWith('blurb_') && !key.endsWith('_hidden')) {
          payload[key] = value.trim();
        }
      }

      // Add visibility settings for all blurb keys
      const allBlurbKeys = getAllBlurbKeys();
      for (const key of allBlurbKeys) {
        const hiddenKey = `${key}_hidden`;
        payload[hiddenKey] = hiddenBlurbs.has(key) ? 'true' : '';
      }

      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save blurbs');
      }

      showToast('success', 'Blurbs saved successfully');
      setHasChanges(false);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to save blurbs');
    } finally {
      setIsSaving(false);
    }
  };

  const updateBlurb = (key: string, value: string) => {
    setBlurbs(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const toggleVisibility = async (key: string) => {
    setTogglingBlurbKey(key);
    const isCurrentlyHidden = hiddenBlurbs.has(key);
    const newHidden = new Set(hiddenBlurbs);

    if (isCurrentlyHidden) {
      newHidden.delete(key);
    } else {
      newHidden.add(key);
    }

    // Optimistic update
    setHiddenBlurbs(newHidden);
    setHasChanges(true);

    try {
      const hiddenKey = `${key}_hidden`;
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [hiddenKey]: isCurrentlyHidden ? '' : 'true' }),
      });

      if (!response.ok) {
        throw new Error('Failed to toggle visibility');
      }

      showToast('success', isCurrentlyHidden ? 'Blurb is now visible' : 'Blurb is now hidden');
    } catch {
      // Rollback on error
      setHiddenBlurbs(hiddenBlurbs);
      showToast('error', 'Failed to toggle visibility');
    } finally {
      setTogglingBlurbKey(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-3 text-earth-600">
          <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <span>Loading blurbs...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-earth-900">Text Blurbs</h1>
          <p className="text-earth-600 mt-1">
            Manage the text content displayed across your website
          </p>
        </div>
        <Button onClick={handleSave} loading={isSaving} disabled={!hasChanges}>
          {hasChanges ? 'Save All Changes' : 'No Changes'}
        </Button>
      </div>

      {/* Page Tabs */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          {PAGE_CONFIGS.map(page => (
            <button
              key={page.id}
              onClick={() => setActivePageId(page.id)}
              className={cn(
                'px-4 py-2 rounded-lg font-medium transition-colors',
                activePageId === page.id
                  ? 'bg-sunrise-600 text-white'
                  : 'bg-earth-100 text-earth-700 hover:bg-earth-200'
              )}
            >
              {page.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-8">
        {activePage.sections.map(section => (
          <BlurbSectionCard
            key={section.id}
            section={section}
            blurbs={blurbs}
            hiddenBlurbs={hiddenBlurbs}
            togglingBlurbKey={togglingBlurbKey}
            onUpdate={updateBlurb}
            onToggleVisibility={toggleVisibility}
            disabled={isSaving}
          />
        ))}
      </div>

      {/* Save Button (Bottom) */}
      <div className="flex justify-end mt-8">
        <Button onClick={handleSave} loading={isSaving} size="lg" disabled={!hasChanges}>
          {hasChanges ? 'Save All Changes' : 'No Changes'}
        </Button>
      </div>
    </div>
  );
}

// ========================================
// Section Card Component
// ========================================

interface BlurbSectionCardProps {
  section: BlurbSection;
  blurbs: BlurbsData;
  hiddenBlurbs: Set<string>;
  togglingBlurbKey: string | null;
  onUpdate: (key: string, value: string) => void;
  onToggleVisibility: (key: string) => void;
  disabled?: boolean;
}

function BlurbSectionCard({
  section,
  blurbs,
  hiddenBlurbs,
  togglingBlurbKey,
  onUpdate,
  onToggleVisibility,
  disabled,
}: BlurbSectionCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{section.title}</CardTitle>
      </CardHeader>
      {section.description && (
        <p className="text-sm text-earth-600 mb-6">{section.description}</p>
      )}
      <div className="space-y-6">
        {section.fields.map(field => {
          const isHidden = hiddenBlurbs.has(field.key);
          const isToggling = togglingBlurbKey === field.key;

          return (
            <div key={field.key}>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor={field.key} className="mb-0">
                  {field.label}
                </Label>
                <button
                  type="button"
                  onClick={() => onToggleVisibility(field.key)}
                  disabled={isToggling || disabled}
                  className={cn(
                    'p-1.5 rounded-lg transition-colors',
                    isHidden
                      ? 'text-earth-400 hover:bg-earth-100'
                      : 'text-green-600 hover:bg-green-50',
                    (isToggling || disabled) && 'opacity-50 cursor-not-allowed'
                  )}
                  title={isHidden ? 'Show on website' : 'Hide from website'}
                >
                  {isToggling ? (
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                  ) : isHidden ? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
              {field.type === 'textarea' ? (
                <Textarea
                  id={field.key}
                  value={blurbs[field.key] || ''}
                  onChange={e => onUpdate(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  disabled={disabled}
                  rows={field.rows || 3}
                  className={isHidden ? 'opacity-60' : ''}
                />
              ) : (
                <Input
                  id={field.key}
                  type="text"
                  value={blurbs[field.key] || ''}
                  onChange={e => onUpdate(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  disabled={disabled}
                  className={isHidden ? 'opacity-60' : ''}
                />
              )}
              {isHidden && (
                <p className="mt-1 text-xs text-amber-600 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Hidden from website (text preserved)
                </p>
              )}
              {!isHidden && field.helpText && (
                <p className="mt-1 text-xs text-earth-500">{field.helpText}</p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
