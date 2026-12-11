import { useRef, useState } from 'react';
import { Camera, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

type PhotoUploadProps = {
  bucket?: string;
  path: string;
  currentUrl?: string | null;
  onUploaded: (url: string) => void;
  label?: string;
  variant?: 'avatar' | 'cover';
  className?: string;
};

export function PhotoUpload({
  bucket = 'school-photos',
  path,
  currentUrl,
  onUploaded,
  label = 'Photo',
  variant = 'avatar',
  className = '',
}: PhotoUploadProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Veuillez sélectionner une image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('L\'image ne doit pas dépasser 5 Mo.');
      return;
    }
    setError('');
    setUploading(true);

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setError('Veuillez vous reconnecter.');
      setUploading(false);
      return;
    }
    // Each user uploads into their own folder (required by storage rules).
    const filePath = `${userData.user.id}/${path}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, { upsert: true, contentType: file.type });

    if (upErr) {
      setError('Erreur lors du téléversement.');
      setUploading(false);
      return;
    }

    // Bucket is private: store a long-lived signed URL (10 years).
    const { data: signed, error: signErr } = await supabase.storage.from(bucket).createSignedUrl(filePath, 60 * 60 * 24 * 365 * 10);
    if (signErr || !signed) {
      setError('Erreur lors du téléversement.');
      setUploading(false);
      return;
    }
    const url = signed.signedUrl;
    setPreview(url);
    onUploaded(url);
    setUploading(false);
  };

  const handleRemove = () => {
    setPreview(null);
    onUploaded('');
  };

  if (variant === 'avatar') {
    return (
      <div className={`photo-upload-avatar ${className}`}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }}
        />
        <div
          className="photo-upload-avatar-circle"
          onClick={() => { if (!uploading) fileRef.current?.click(); }}
          role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!uploading) fileRef.current?.click(); } }}
          aria-label={label}
          style={preview ? { backgroundImage: `url(${preview})` } : undefined}
        >
          {!preview && !uploading && <Camera size={22} />}
          {uploading && <Loader2 size={20} className="spin" />}
          {preview && !uploading && <div className="photo-upload-avatar-overlay"><Camera size={16} /> Changer</div>}
        </div>
        {error && <span className="photo-upload-error">{error}</span>}
        {preview && !error && (
          <button className="photo-upload-remove" onClick={(e) => { e.stopPropagation(); handleRemove(); }}>
            <X size={12} /> Retirer
          </button>
        )}
        <span className="photo-upload-label">{label}</span>
      </div>
    );
  }

  return (
    <div className={`photo-upload-cover ${className}`}>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }}
      />
      <div
        className="photo-upload-cover-area"
        onClick={() => { if (!uploading) fileRef.current?.click(); }}
          role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!uploading) fileRef.current?.click(); } }}
          aria-label={label}
        style={preview ? { backgroundImage: `url(${preview})` } : undefined}
      >
        {!preview && !uploading && (
          <div className="photo-upload-cover-placeholder">
            <ImageIcon size={28} />
            <span>Cliquer pour téléverser {label}</span>
          </div>
        )}
        {uploading && (
          <div className="photo-upload-cover-placeholder">
            <Loader2 size={24} className="spin" />
            <span>Téléversement...</span>
          </div>
        )}
        {preview && !uploading && (
          <div className="photo-upload-cover-overlay">
            <Camera size={16} /> Changer la photo
          </div>
        )}
      </div>
      {error && <span className="photo-upload-error">{error}</span>}
      {preview && !error && (
        <button className="photo-upload-remove" onClick={(e) => { e.stopPropagation(); handleRemove(); }}>
          <X size={12} /> Retirer
        </button>
      )}
    </div>
  );
}
