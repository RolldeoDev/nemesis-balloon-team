'use client';

// ========================================
// Salt Lake Soaring - Site Settings Client
// ========================================

import { useState, useEffect } from 'react';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  Input,
  Label,
  ImagePicker,
  useToast,
} from '@/components/admin';

// ========================================
// Types
// ========================================

type SettingsData = {
  // Company Information
  company_name: string;
  company_tagline_top: string;
  company_tagline_bottom: string;
  company_phone: string;
  company_email: string;
  company_city: string;
  company_state: string;
  // Contact Settings
  contact_phone_formatted: string;
  contact_phone_link: string;
  contact_email_link: string;
  // Social Media Links
  social_facebook: string;
  social_instagram: string;
  social_youtube: string;
  social_tripadvisor: string;
  social_tiktok: string;
  // Booking
  booking_url: string;
  booking_cta_text: string;
  // Hero Images
  hero_image_id: string;
  hero_image_url: string;
  about_hero_image_id: string;
  about_hero_image_url: string;
  // Trust Statistics
  trust_stat_1_value: string;
  trust_stat_1_label: string;
  trust_stat_2_value: string;
  trust_stat_2_label: string;
  trust_stat_3_value: string;
  trust_stat_3_label: string;
  trust_stat_4_value: string;
  trust_stat_4_label: string;
};

const defaultSettings: SettingsData = {
  company_name: '',
  company_tagline_top: '',
  company_tagline_bottom: '',
  company_phone: '',
  company_email: '',
  company_city: '',
  company_state: '',
  contact_phone_formatted: '',
  contact_phone_link: '',
  contact_email_link: '',
  social_facebook: '',
  social_instagram: '',
  social_youtube: '',
  social_tripadvisor: '',
  social_tiktok: '',
  booking_url: '',
  booking_cta_text: '',
  hero_image_id: '',
  hero_image_url: '',
  about_hero_image_id: '',
  about_hero_image_url: '',
  trust_stat_1_value: '',
  trust_stat_1_label: '',
  trust_stat_2_value: '',
  trust_stat_2_label: '',
  trust_stat_3_value: '',
  trust_stat_3_label: '',
  trust_stat_4_value: '',
  trust_stat_4_label: '',
};

// ========================================
// Component
// ========================================

export default function SettingsClient() {
  const { showToast } = useToast();

  // State
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load settings on mount
  useEffect(() => {
    const loadSettingsOnMount = async () => {
      try {
        const response = await fetch('/api/admin/settings');
        if (!response.ok) {
          throw new Error('Failed to load settings');
        }
        const data = await response.json();

        // Merge with defaults to ensure all keys exist
        // Note: hero_image_url and about_hero_image_url are resolved by the API
        setSettings({
          ...defaultSettings,
          ...data,
        });
      } catch {
        showToast('error', 'Failed to load settings');
      } finally {
        setIsLoading(false);
      }
    };
    loadSettingsOnMount();
  }, [showToast]);

  const handleSave = async () => {
    setIsSaving(true);

    try {
      // Prepare payload - exclude URL fields, only send data fields
      const payload: Record<string, string> = {
        company_name: settings.company_name,
        company_tagline_top: settings.company_tagline_top,
        company_tagline_bottom: settings.company_tagline_bottom,
        company_phone: settings.company_phone,
        company_email: settings.company_email,
        company_city: settings.company_city,
        company_state: settings.company_state,
        contact_phone_formatted: settings.contact_phone_formatted,
        contact_phone_link: settings.contact_phone_link,
        contact_email_link: settings.contact_email_link,
        social_facebook: settings.social_facebook,
        social_instagram: settings.social_instagram,
        social_youtube: settings.social_youtube,
        social_tripadvisor: settings.social_tripadvisor,
        social_tiktok: settings.social_tiktok,
        booking_url: settings.booking_url,
        booking_cta_text: settings.booking_cta_text,
        hero_image_id: settings.hero_image_id,
        about_hero_image_id: settings.about_hero_image_id,
        trust_stat_1_value: settings.trust_stat_1_value,
        trust_stat_1_label: settings.trust_stat_1_label,
        trust_stat_2_value: settings.trust_stat_2_value,
        trust_stat_2_label: settings.trust_stat_2_label,
        trust_stat_3_value: settings.trust_stat_3_value,
        trust_stat_3_label: settings.trust_stat_3_label,
        trust_stat_4_value: settings.trust_stat_4_value,
        trust_stat_4_label: settings.trust_stat_4_label,
      };

      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save settings');
      }

      showToast('success', 'Settings saved successfully');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const updateSetting = (key: keyof SettingsData, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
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
          <span>Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-heading font-bold text-earth-900">Site Settings</h1>
        <Button onClick={handleSave} loading={isSaving}>
          Save All Settings
        </Button>
      </div>

      <div className="space-y-8">
        {/* Company Information */}
        <Card>
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="company_name">Company Name</Label>
              <Input
                id="company_name"
                type="text"
                value={settings.company_name}
                onChange={(e) => updateSetting('company_name', e.target.value)}
                placeholder="Salt Lake Soaring"
                disabled={isSaving}
              />
            </div>
            <div>
              <Label htmlFor="company_tagline_top">Tagline Top Text (White)</Label>
              <Input
                id="company_tagline_top"
                type="text"
                value={settings.company_tagline_top}
                onChange={(e) => updateSetting('company_tagline_top', e.target.value)}
                placeholder="Don't just fly,"
                disabled={isSaving}
              />
              <p className="mt-1 text-xs text-earth-500">
                First line of the hero tagline (displayed in white)
              </p>
            </div>
            <div>
              <Label htmlFor="company_tagline_bottom">Tagline Bottom Text (Yellow)</Label>
              <Input
                id="company_tagline_bottom"
                type="text"
                value={settings.company_tagline_bottom}
                onChange={(e) => updateSetting('company_tagline_bottom', e.target.value)}
                placeholder="SOAR!"
                disabled={isSaving}
              />
              <p className="mt-1 text-xs text-earth-500">
                Second line of the hero tagline (displayed in yellow/sunrise color)
              </p>
            </div>
            <div>
              <Label htmlFor="company_phone">Phone</Label>
              <Input
                id="company_phone"
                type="tel"
                value={settings.company_phone}
                onChange={(e) => updateSetting('company_phone', e.target.value)}
                placeholder="(801) 555-1234"
                disabled={isSaving}
              />
            </div>
            <div>
              <Label htmlFor="company_email">Email</Label>
              <Input
                id="company_email"
                type="email"
                value={settings.company_email}
                onChange={(e) => updateSetting('company_email', e.target.value)}
                placeholder="info@saltlakesoaring.com"
                disabled={isSaving}
              />
            </div>
            <div>
              <Label htmlFor="company_city">City</Label>
              <Input
                id="company_city"
                type="text"
                value={settings.company_city}
                onChange={(e) => updateSetting('company_city', e.target.value)}
                placeholder="Salt Lake City"
                disabled={isSaving}
              />
            </div>
            <div>
              <Label htmlFor="company_state">State</Label>
              <Input
                id="company_state"
                type="text"
                value={settings.company_state}
                onChange={(e) => updateSetting('company_state', e.target.value)}
                placeholder="UT"
                disabled={isSaving}
              />
            </div>
          </div>
        </Card>

        {/* Contact Display Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Display Settings</CardTitle>
          </CardHeader>
          <p className="text-sm text-earth-600 mb-6">
            These settings control how contact information is displayed on the public site.
            Phone and email links should include the appropriate protocol (tel: and mailto:).
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <Label htmlFor="contact_phone_formatted">Formatted Phone Display</Label>
              <Input
                id="contact_phone_formatted"
                type="text"
                value={settings.contact_phone_formatted}
                onChange={(e) => updateSetting('contact_phone_formatted', e.target.value)}
                placeholder="(801) 555-1234"
                disabled={isSaving}
              />
              <p className="mt-1 text-xs text-earth-500">
                How the phone number appears to visitors
              </p>
            </div>
            <div>
              <Label htmlFor="contact_phone_link">Phone Link</Label>
              <Input
                id="contact_phone_link"
                type="text"
                value={settings.contact_phone_link}
                onChange={(e) => updateSetting('contact_phone_link', e.target.value)}
                placeholder="tel:+18015551234"
                disabled={isSaving}
              />
              <p className="mt-1 text-xs text-earth-500">
                The link for click-to-call (include tel:)
              </p>
            </div>
            <div>
              <Label htmlFor="contact_email_link">Email Link</Label>
              <Input
                id="contact_email_link"
                type="text"
                value={settings.contact_email_link}
                onChange={(e) => updateSetting('contact_email_link', e.target.value)}
                placeholder="mailto:info@example.com"
                disabled={isSaving}
              />
              <p className="mt-1 text-xs text-earth-500">
                The link for click-to-email (include mailto:)
              </p>
            </div>
          </div>
        </Card>

        {/* Social Media Links */}
        <Card>
          <CardHeader>
            <CardTitle>Social Media Links</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="social_facebook">Facebook URL</Label>
              <Input
                id="social_facebook"
                type="url"
                value={settings.social_facebook}
                onChange={(e) => updateSetting('social_facebook', e.target.value)}
                placeholder="https://facebook.com/saltlakesoaring"
                disabled={isSaving}
              />
            </div>
            <div>
              <Label htmlFor="social_instagram">Instagram URL</Label>
              <Input
                id="social_instagram"
                type="url"
                value={settings.social_instagram}
                onChange={(e) => updateSetting('social_instagram', e.target.value)}
                placeholder="https://instagram.com/saltlakesoaring"
                disabled={isSaving}
              />
            </div>
            <div>
              <Label htmlFor="social_youtube">YouTube URL</Label>
              <Input
                id="social_youtube"
                type="url"
                value={settings.social_youtube}
                onChange={(e) => updateSetting('social_youtube', e.target.value)}
                placeholder="https://youtube.com/@saltlakesoaring"
                disabled={isSaving}
              />
            </div>
            <div>
              <Label htmlFor="social_tripadvisor">TripAdvisor URL</Label>
              <Input
                id="social_tripadvisor"
                type="url"
                value={settings.social_tripadvisor}
                onChange={(e) => updateSetting('social_tripadvisor', e.target.value)}
                placeholder="https://tripadvisor.com/..."
                disabled={isSaving}
              />
            </div>
            <div>
              <Label htmlFor="social_tiktok">TikTok URL</Label>
              <Input
                id="social_tiktok"
                type="url"
                value={settings.social_tiktok}
                onChange={(e) => updateSetting('social_tiktok', e.target.value)}
                placeholder="https://tiktok.com/@saltlakesoaring"
                disabled={isSaving}
              />
            </div>
          </div>
        </Card>

        {/* Booking */}
        <Card>
          <CardHeader>
            <CardTitle>Booking</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="booking_url">Booking URL</Label>
              <Input
                id="booking_url"
                type="url"
                value={settings.booking_url}
                onChange={(e) => updateSetting('booking_url', e.target.value)}
                placeholder="https://booking.example.com"
                disabled={isSaving}
              />
              <p className="mt-1 text-xs text-earth-500">
                External booking system URL
              </p>
            </div>
            <div>
              <Label htmlFor="booking_cta_text">CTA Button Text</Label>
              <Input
                id="booking_cta_text"
                type="text"
                value={settings.booking_cta_text}
                onChange={(e) => updateSetting('booking_cta_text', e.target.value)}
                placeholder="Book Your Flight"
                disabled={isSaving}
              />
              <p className="mt-1 text-xs text-earth-500">
                Text displayed on booking buttons throughout the site
              </p>
            </div>
          </div>
        </Card>

        {/* Hero Images */}
        <Card>
          <CardHeader>
            <CardTitle>Hero Images</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ImagePicker
              label="Home Page Hero Image"
              name="hero_image"
              value={settings.hero_image_url || null}
              onChange={(imageId, imageUrl) => {
                setSettings((prev) => ({
                  ...prev,
                  hero_image_id: imageId || '',
                  hero_image_url: imageUrl || '',
                }));
              }}
            />
            <ImagePicker
              label="About Page Hero Image"
              name="about_hero_image"
              value={settings.about_hero_image_url || null}
              onChange={(imageId, imageUrl) => {
                setSettings((prev) => ({
                  ...prev,
                  about_hero_image_id: imageId || '',
                  about_hero_image_url: imageUrl || '',
                }));
              }}
            />
          </div>
        </Card>

        {/* Trust Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Trust Statistics</CardTitle>
          </CardHeader>
          <p className="text-sm text-earth-600 mb-6">
            These statistics appear as badges on the home page to build trust with visitors.
          </p>
          <div className="space-y-4">
            {/* Stat 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-earth-50 rounded-lg">
              <div>
                <Label htmlFor="trust_stat_1_value">Statistic 1 Value</Label>
                <Input
                  id="trust_stat_1_value"
                  type="text"
                  value={settings.trust_stat_1_value}
                  onChange={(e) => updateSetting('trust_stat_1_value', e.target.value)}
                  placeholder="30+"
                  disabled={isSaving}
                />
              </div>
              <div>
                <Label htmlFor="trust_stat_1_label">Statistic 1 Label</Label>
                <Input
                  id="trust_stat_1_label"
                  type="text"
                  value={settings.trust_stat_1_label}
                  onChange={(e) => updateSetting('trust_stat_1_label', e.target.value)}
                  placeholder="Years Experience"
                  disabled={isSaving}
                />
              </div>
            </div>

            {/* Stat 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-earth-50 rounded-lg">
              <div>
                <Label htmlFor="trust_stat_2_value">Statistic 2 Value</Label>
                <Input
                  id="trust_stat_2_value"
                  type="text"
                  value={settings.trust_stat_2_value}
                  onChange={(e) => updateSetting('trust_stat_2_value', e.target.value)}
                  placeholder="10,000+"
                  disabled={isSaving}
                />
              </div>
              <div>
                <Label htmlFor="trust_stat_2_label">Statistic 2 Label</Label>
                <Input
                  id="trust_stat_2_label"
                  type="text"
                  value={settings.trust_stat_2_label}
                  onChange={(e) => updateSetting('trust_stat_2_label', e.target.value)}
                  placeholder="Happy Customers"
                  disabled={isSaving}
                />
              </div>
            </div>

            {/* Stat 3 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-earth-50 rounded-lg">
              <div>
                <Label htmlFor="trust_stat_3_value">Statistic 3 Value</Label>
                <Input
                  id="trust_stat_3_value"
                  type="text"
                  value={settings.trust_stat_3_value}
                  onChange={(e) => updateSetting('trust_stat_3_value', e.target.value)}
                  placeholder="100%"
                  disabled={isSaving}
                />
              </div>
              <div>
                <Label htmlFor="trust_stat_3_label">Statistic 3 Label</Label>
                <Input
                  id="trust_stat_3_label"
                  type="text"
                  value={settings.trust_stat_3_label}
                  onChange={(e) => updateSetting('trust_stat_3_label', e.target.value)}
                  placeholder="Safety Record"
                  disabled={isSaving}
                />
              </div>
            </div>

            {/* Stat 4 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-earth-50 rounded-lg">
              <div>
                <Label htmlFor="trust_stat_4_value">Statistic 4 Value</Label>
                <Input
                  id="trust_stat_4_value"
                  type="text"
                  value={settings.trust_stat_4_value}
                  onChange={(e) => updateSetting('trust_stat_4_value', e.target.value)}
                  placeholder="5.0"
                  disabled={isSaving}
                />
              </div>
              <div>
                <Label htmlFor="trust_stat_4_label">Statistic 4 Label</Label>
                <Input
                  id="trust_stat_4_label"
                  type="text"
                  value={settings.trust_stat_4_label}
                  onChange={(e) => updateSetting('trust_stat_4_label', e.target.value)}
                  placeholder="Star Rating"
                  disabled={isSaving}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Save Button (Bottom) */}
        <div className="flex justify-end">
          <Button onClick={handleSave} loading={isSaving} size="lg">
            Save All Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
