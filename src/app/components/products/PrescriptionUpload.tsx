"use client";

import { useState } from "react";
import { Upload, X, FileText } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface PrescriptionUploadProps {
  onUploadComplete?: (fileUrl: string) => void;
  onClose?: () => void;
}

export default function PrescriptionUpload({ onUploadComplete, onClose }: PrescriptionUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    doctor_name: "",
    patient_name: "",
    prescription_date: "",
    notes: ""
  });
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({ title: "File too large", description: "Please select a file under 10MB", variant: "destructive" });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    try {
      // Upload file
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);

      const uploadRes = await fetch('/api/prescriptions/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (!uploadRes.ok) throw new Error('Upload failed');
      const { file_url } = await uploadRes.json();

      // Submit prescription details
      const prescriptionRes = await fetch('/api/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file_url,
          ...formData
        }),
      });

      if (!prescriptionRes.ok) throw new Error('Prescription submission failed');

      toast({ title: "Prescription uploaded", description: "Your prescription is being reviewed" });
      onUploadComplete?.(file_url);
      onClose?.();
    } catch (error) {
      console.error('Prescription upload failed:', error);
      toast({ title: "Upload failed", description: "Please try again", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Upload Prescription</h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">Prescription File</label>
            {!file ? (
              <label className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center cursor-pointer hover:border-slate-400">
                <Upload className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                <p className="text-sm text-slate-600">Click to upload or drag and drop</p>
                <p className="text-xs text-slate-500">PDF, JPG, PNG up to 10MB</p>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex items-center gap-2 p-3 border rounded-lg">
                <FileText className="h-5 w-5 text-slate-500" />
                <span className="text-sm flex-1">{file.name}</span>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="p-1 hover:bg-slate-100 rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder="Doctor Name"
              value={formData.doctor_name}
              onChange={(e) => setFormData(prev => ({ ...prev, doctor_name: e.target.value }))}
              className="px-3 py-2 border rounded-lg text-sm"
              required
            />
            <input
              placeholder="Patient Name"
              value={formData.patient_name}
              onChange={(e) => setFormData(prev => ({ ...prev, patient_name: e.target.value }))}
              className="px-3 py-2 border rounded-lg text-sm"
              required
            />
          </div>

          <input
            type="date"
            placeholder="Prescription Date"
            value={formData.prescription_date}
            onChange={(e) => setFormData(prev => ({ ...prev, prescription_date: e.target.value }))}
            className="w-full px-3 py-2 border rounded-lg text-sm"
            required
          />

          <textarea
            placeholder="Additional notes (optional)"
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            className="w-full px-3 py-2 border rounded-lg text-sm h-20 resize-none"
          />

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border rounded-lg text-sm hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!file || uploading}
              className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}