import { useState } from "react";
import { BookOpen, FileText, Loader2, Receipt, UploadCloud, X } from "lucide-react";
import { GLCodeAutocomplete } from "../../fields/GLCodeAutocomplete";

interface AttachmentProps {
  attachmentLabel: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  file?: File | null;
  onFileChange: (file: File | null) => void;
  isExtractingOcr?: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DropzoneBody({
  file,
  isDragging,
  onClear,
}: {
  file?: File | null;
  isDragging: boolean;
  onClear: (e: React.MouseEvent) => void;
}) {
  if (file) {
    return (
      <div className="flex items-center justify-between gap-3 text-left">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0">
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">{file.name}</div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400">
              {formatFileSize(file.size)} · Drop another file or click to replace
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClear}
          title="Remove file"
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-1.5 py-1">
      <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors ${isDragging ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/60 dark:text-indigo-300" : "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"}`}>
        <UploadCloud className="h-5 w-5" />
      </div>
      <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
        {isDragging ? "Drop your vendor invoice here" : "Drag & drop vendor invoice here, or click to browse"}
      </div>
      <p className="text-[11px] text-slate-500 dark:text-zinc-400">
        PDF, PNG, JPG, WEBP · Auto-extracts vendor (including logos), invoice #, dates, amount &amp; account #
      </p>
    </div>
  );
}

/** Bill/invoice/receipt dotted drag-and-drop upload zone with OCR indicator. */
export function VendorAttachmentField({
  attachmentLabel,
  fileInputRef,
  file,
  onFileChange,
  isExtractingOcr,
}: AttachmentProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    if (dropped) onFileChange(dropped);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (fileInputRef.current) fileInputRef.current.value = "";
    onFileChange(null);
  };

  const dropzoneTone = isDragging
    ? "border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/40 scale-[1.005]"
    : file
      ? "border-emerald-400/80 bg-emerald-50/40 dark:bg-emerald-950/20 hover:border-emerald-500"
      : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/70 hover:border-indigo-400 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20";

  return (
    <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <label className="text-xs font-semibold text-slate-800 dark:text-zinc-200 uppercase tracking-wider">
            {attachmentLabel}
          </label>
        </div>
        {isExtractingOcr && (
          <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium inline-flex items-center gap-1.5">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Extracting vendor, dates, amount &amp; account #...
          </span>
        )}
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); }}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); }}
        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); }}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed p-5 text-center transition-all cursor-pointer select-none ${dropzoneTone}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx"
          onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
          className="hidden"
        />
        <DropzoneBody file={file} isDragging={isDragging} onClear={handleClear} />
      </div>
    </div>
  );
}

interface GlProps {
  glCode: string;
  onGlCodeChange: (val: string) => void;
  isSubmitting: boolean;
}

/** GL Account / Category selector for CreateWireTransferDialog. */
export function PayableGlField({ glCode, onGlCodeChange, isSubmitting }: GlProps) {
  return (
    <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800 space-y-2">
      <div className="flex items-center gap-2">
        <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        <label className="text-xs font-semibold text-slate-800 dark:text-zinc-200 uppercase tracking-wider">
          GL Account / Category
        </label>
      </div>
      <GLCodeAutocomplete
        value={glCode}
        onChange={onGlCodeChange}
        disabled={isSubmitting}
        placeholder="Select or search GL Category (e.g. 6340 - Office Supplies)"
        showDetailCard={false}
      />
    </div>
  );
}

interface Props extends AttachmentProps, GlProps {}

/** GL Account / Category selector and bill/receipt file upload for CreateWireTransferDialog. */
export function PayableGlAndAttachmentFields(props: Props) {
  return (
    <>
      <PayableGlField glCode={props.glCode} onGlCodeChange={props.onGlCodeChange} isSubmitting={props.isSubmitting} />
      <VendorAttachmentField
        attachmentLabel={props.attachmentLabel}
        fileInputRef={props.fileInputRef}
        file={props.file}
        onFileChange={props.onFileChange}
        isExtractingOcr={props.isExtractingOcr}
      />
    </>
  );
}
