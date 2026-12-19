import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Download, Package, Eye, Sparkles, X, ExternalLink } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { saveAs } from "file-saver";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ExportTree } from "@/components/export/ExportTree";
import { ExportProgressDialog } from "@/components/export/ExportProgressDialog";
import { BackupCard } from "@/components/export/BackupCard";
import { YearSubjectFilter } from "@/components/export/YearSubjectFilter";
import { fetchHierarchy } from "@/lib/export/fetchStudyData";
import { buildStudyPack, type StudyPackArtifacts } from "@/lib/export/zipStudyPack";
import { buildSeparateFiles, planFileGroups, type SeparateResult } from "@/lib/export/buildSeparateFiles";
import type {
  ExportSubject,
  ExportChapter,
  ExportTopic,
  ExportOptions,
  ProgressEvent,
} from "@/lib/export/types";

interface ExportCenterProps {
  embedded?: boolean;
  onBack?: () => void;
}

export default function ExportCenter({ embedded = false, onBack }: ExportCenterProps) {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [subjects, setSubjects] = useState<ExportSubject[]>([]);
  const [chapters, setChapters] = useState<ExportChapter[]>([]);
  const [topics, setTopics] = useState<ExportTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const [opts, setOpts] = useState<ExportOptions>({
    paper: "a4",
    includeSummary: true,
    includeMnemonic: true,
    includeOutline: true,
  });

  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<ProgressEvent[]>([]);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    (async () => {
      try {
        const h = await fetchHierarchy(user.id);
        setSubjects(h.subjects);
        setChapters(h.chapters);
        setTopics(h.topics);
      } catch (e: any) {
        toast({
          title: "Failed to load",
          description: e?.message || "Could not load hierarchy.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [user, authLoading, navigate, toast]);

  const [shownSubjects, setShownSubjects] = useState<Set<string>>(new Set());
  const visibleSubjects = useMemo(() => {
    const list = shownSubjects.size === 0 ? subjects : subjects.filter((s) => shownSubjects.has(s.id));
    // 1st Year first, then 2nd Year, keeping name order within each year.
    return [...list].sort((a, b) => (a.year ?? 1) - (b.year ?? 1));
  }, [subjects, shownSubjects]);
  const allTopicIds = useMemo(() => {
    const ids = new Set(visibleSubjects.map((s) => s.id));
    return topics.filter((t) => t.subject_id && ids.has(t.subject_id)).map((t) => t.id);
  }, [topics, visibleSubjects]);
  // "Select all" adds every topic in the subjects currently shown.
  const selectAll = () => setSelected((prev) => new Set([...prev, ...allTopicIds]));
  const deselectAll = () => setSelected(new Set());

  const selectedCount = selected.size;
  const selectedChapterCount = useMemo(() => {
    const chSet = new Set<string>();
    topics.forEach((t) => {
      if (selected.has(t.id) && t.chapter_id) chSet.add(t.chapter_id);
    });
    return chSet.size;
  }, [selected, topics]);
  const selectedSubjectCount = useMemo(() => {
    const sSet = new Set<string>();
    topics.forEach((t) => {
      if (selected.has(t.id) && t.subject_id) sSet.add(t.subject_id);
    });
    return sSet.size;
  }, [selected, topics]);

  // Page estimate: cover (1) + TOC (~1 per 40 topics) + topics * 2 avg
  const estimatedPages = selectedCount === 0
    ? 0
    : 1 + Math.max(1, Math.ceil(selectedCount / 40)) + selectedCount * 2;

  const [artifacts, setArtifacts] = useState<StudyPackArtifacts | null>(null);
  const [format, setFormat] = useState<"zip" | "pdf" | "docx" | "html">("pdf");

  const [separate, setSeparate] = useState(false);
  const [action, setAction] = useState<"view" | "download" | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [separateResult, setSeparateResult] = useState<SeparateResult | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerUrl, setViewerUrl] = useState<string | null>(null);
  const [viewerTitle, setViewerTitle] = useState("Study Pack preview");

  const closeViewer = () => {
    setViewerOpen(false);
    if (viewerUrl) URL.revokeObjectURL(viewerUrl);
    setViewerUrl(null);
  };

  // Invalidate a previously built pack when selection or options change.
  useEffect(() => {
    setArtifacts(null);
    setSeparateResult(null);
    setAction(null);
    setDownloadError(null);
    closeViewer();
  }, [selected, opts]);

  // Packaging uses the generated snapshot, never another load of the notes.
  useEffect(() => {
    let active = true;
    setSeparateResult(null);
    setDownloadError(null);
    setPreparing(false);
    if (!artifacts || action !== "download" || !separate) return;
    setPreparing(true);
    const snapshotTopics = artifacts.bundles.map((b) => b.topic);
    const groups = planFileGroups(new Set(snapshotTopics.map((t) => t.id)), topics, chapters);
    buildSeparateFiles({ groups, userId: user?.id ?? "", opts, format,
      bundles: artifacts.bundles, exportedAt: artifacts.exportedAt,
    }).then((result) => { if (active) setSeparateResult(result); })
      .catch((e) => { if (active) setDownloadError(e?.message || "Could not prepare separate files."); })
      .finally(() => { if (active) setPreparing(false); });
    return () => { active = false; };
  }, [artifacts, action, separate, format]);

  // Revoke any active blob URL on unmount.
  useEffect(() => {
    return () => {
      if (viewerUrl) URL.revokeObjectURL(viewerUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onGenerate = async () => {
    if (!user || selected.size === 0) return;
    setRunning(true);
    setProgress([]);
    setDone(false);
    setError(null);
    setArtifacts(null);
    setSeparateResult(null);
    setDialogOpen(true);
    try {
      const built = await buildStudyPack({
        topicIds: Array.from(selected),
        userId: user.id,
        opts,
        onProgress: (e) => setProgress((p) => [...p, e]),
      });
      setArtifacts(built);
      setDone(true);
      toast({
        title: "Study Pack ready",
        description: `Choose View or Download. Your pack is already generated.`,
      });
    } catch (e: any) {
      console.error("Study Pack failed:", e);
      setError(e?.message || "Unknown error.");
    } finally {
      setRunning(false);
    }
  };

  const getBlobForFormat = (a: StudyPackArtifacts, f: typeof format): { blob: Blob; filename: string; viewable: boolean } => {
    switch (f) {
      case "zip":  return { blob: a.zipBlob,  filename: a.zipFilename,               viewable: false };
      case "pdf":  return { blob: a.pdfBlob,  filename: `StudyPack-${a.stamp}.pdf`,  viewable: true  };
      case "docx": return { blob: a.docxBlob, filename: `StudyPack-${a.stamp}.docx`, viewable: false };
      case "html": return { blob: a.htmlBlob, filename: `StudyPack-${a.stamp}.html`, viewable: true  };
    }
  };

  const onDownload = () => {
    if (separate) {
      if (separateResult) saveAs(separateResult.blob, separateResult.filename);
      return;
    }
    if (!artifacts) return;
    const { blob, filename } = getBlobForFormat(artifacts, format);
    saveAs(blob, filename);
  };

  const onView = () => {
    if (!artifacts) return;
    const { blob, viewable } = getBlobForFormat(artifacts, format);
    if (!viewable) {
      toast({
        title: "Preview not available",
        description: "Word and ZIP formats can't be viewed in-browser. Please download instead.",
        variant: "destructive",
      });
      return;
    }
    if (viewerUrl) URL.revokeObjectURL(viewerUrl);
    const url = URL.createObjectURL(blob);
    setViewerUrl(url);
    setViewerTitle(`Study Pack — ${format.toUpperCase()}`);
    setViewerOpen(true);
  };

  return (
    <div className={embedded ? "bg-background" : "min-h-screen bg-background"}>
      <div className={embedded ? "p-8" : "max-w-4xl mx-auto p-6"}>
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="sm" onClick={() => (embedded ? onBack?.() : navigate("/app"))}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold">Export Center</h1>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-6 max-w-2xl">
          Select your notes and generate the <strong>Study Pack</strong> first.
          Then view it, or download one combined document or separate chapter/topic files in a ZIP.
        </p>

        {user && <BackupCard userId={user.id} />}

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 p-0 overflow-hidden">
            <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 p-3 border-b bg-card/95 backdrop-blur">
              <h2 className="font-semibold mr-2">Select what to export</h2>
              <span className="text-sm text-muted-foreground">
                {selectedCount === 0
                  ? "Select at least one topic to enable export"
                  : `${selectedCount} topic${selectedCount === 1 ? "" : "s"} selected`}
              </span>
              <div className="flex gap-2 ml-auto">
                <Button size="sm" variant="outline" onClick={selectAll} disabled={loading}>
                  Select all
                </Button>
                <Button size="sm" variant="outline" onClick={deselectAll} disabled={loading}>
                  Deselect all
                </Button>
                <Button
                  size="sm"
                  disabled={selectedCount === 0 || running}
                  onClick={onGenerate}
                  variant={artifacts ? "outline" : "default"}
                >
                  <Sparkles className="w-4 h-4 mr-1.5" />
                  {running ? "Generating…" : artifacts ? "Regenerate" : "Generate Study Pack"}
                </Button>
              </div>
            </div>
            <div className="p-4">
              {loading ? (
                <div className="text-sm text-muted-foreground p-4">Loading hierarchy…</div>
              ) : (
                <>
                  <div className="mb-4">
                    <YearSubjectFilter
                      subjects={subjects}
                      shown={shownSubjects}
                      onChange={setShownSubjects}
                    />
                  </div>
                  <div className="max-h-[60vh] overflow-y-auto">
                    <ExportTree
                      key={visibleSubjects.map((s) => s.id).join(",")}
                      subjects={visibleSubjects}
                      chapters={chapters}
                      topics={topics}
                      selectedTopicIds={selected}
                      onChange={setSelected}
                    />
                  </div>
                </>
              )}
            </div>
          </Card>

          <Card className="p-4 space-y-4 h-fit sticky top-4">
            <div>
              <h2 className="font-semibold mb-2">Summary</h2>
              <div className="text-sm space-y-1">
                <div>{selectedSubjectCount} subject{selectedSubjectCount === 1 ? "" : "s"}</div>
                <div>{selectedChapterCount} chapter{selectedChapterCount === 1 ? "" : "s"}</div>
                <div className="font-medium">
                  {selectedCount} topic{selectedCount === 1 ? "" : "s"} selected
                </div>
                <div className="text-muted-foreground text-xs">
                  ≈ {estimatedPages} pages
                </div>
              </div>
            </div>

            <div className="border-t pt-4 space-y-3">
              <h3 className="font-semibold text-sm">Options</h3>

              <div className="flex items-center justify-between">
                <Label htmlFor="paper" className="text-sm">Paper</Label>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant={opts.paper === "a4" ? "default" : "outline"}
                    onClick={() => setOpts({ ...opts, paper: "a4" })}
                  >
                    A4
                  </Button>
                  <Button
                    size="sm"
                    variant={opts.paper === "letter" ? "default" : "outline"}
                    onClick={() => setOpts({ ...opts, paper: "letter" })}
                  >
                    Letter
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="outline" className="text-sm">Include outline</Label>
                <Switch
                  id="outline"
                  checked={opts.includeOutline}
                  onCheckedChange={(c) => setOpts({ ...opts, includeOutline: c })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="summary" className="text-sm">Include Summary tab</Label>
                <Switch
                  id="summary"
                  checked={opts.includeSummary}
                  onCheckedChange={(c) => setOpts({ ...opts, includeSummary: c })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="mnemonic" className="text-sm">Include Mnemonic tab</Label>
                <Switch
                  id="mnemonic"
                  checked={opts.includeMnemonic}
                  onCheckedChange={(c) => setOpts({ ...opts, includeMnemonic: c })}
                />
              </div>
            </div>

            <div className="border-t pt-4 space-y-3">
              <Button
                className="w-full"
                disabled={selectedCount === 0 || running}
                onClick={onGenerate}
                variant={artifacts ? "outline" : "default"}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {running
                  ? "Generating…"
                  : artifacts
                    ? "Regenerate Study Pack"
                    : "Generate Study Pack"}
              </Button>

              {!artifacts && <p className="text-xs text-muted-foreground">Step 1: Generate your selected notes. View and download choices appear when ready.</p>}
              {artifacts && <div className="space-y-3">
                <h3 className="font-semibold text-sm">Step 2: View or download</h3>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant={action === "view" ? "default" : "outline"} onClick={() => { setAction("view"); if (format === "zip" || format === "docx") setFormat("pdf"); }}>
                    <Eye className="w-4 h-4 mr-2" />View
                  </Button>
                  <Button variant={action === "download" ? "default" : "outline"} onClick={() => setAction("download")}>
                    <Download className="w-4 h-4 mr-2" />Download
                  </Button>
                </div>
                {action === "download" && <div className="space-y-2">
                  <Label htmlFor="download-layout">Step 3: One document or separate files</Label>
                  <Select value={separate ? "separate" : "combined"} onValueChange={(v) => setSeparate(v === "separate")}>
                    <SelectTrigger id="download-layout"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="combined">One combined document</SelectItem>
                      <SelectItem value="separate">Separate files (ZIP)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">{separate
                    ? "One file per fully selected chapter; partially selected chapters get one file per selected topic. All files arrive together in a ZIP."
                    : "All selected notes in one document. All formats downloads a ZIP containing PDF, Word, and HTML versions."}</p>
                </div>}
                {action && <div className="space-y-2">
                  <Label htmlFor="export-format">Format</Label>
                  <Select value={format} onValueChange={(v) => setFormat(v as typeof format)}>
                    <SelectTrigger id="export-format"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="html">HTML</SelectItem>
                      {action === "download" && <SelectItem value="docx">Word (.docx)</SelectItem>}
                      {action === "download" && <SelectItem value="zip">All formats (ZIP)</SelectItem>}
                    </SelectContent>
                  </Select>
                </div>}
                {action === "view" && <Button className="w-full" variant="outline" onClick={onView}>
                  <Eye className="w-4 h-4 mr-2" />View pack
                </Button>}
                {action === "download" && <>
                  {downloadError && <p role="alert" className="text-sm text-destructive">{downloadError} Choose another format or switch to one combined document to try again.</p>}
                  {separateResult && <p className="text-xs text-muted-foreground">ZIP ready: {separateResult.count} file{separateResult.count === 1 ? "" : "s"}.</p>}
                  <Button className="w-full" disabled={separate && (!separateResult || preparing)} onClick={onDownload}>
                    <Download className="w-4 h-4 mr-2" />{preparing ? "Preparing separate files…" : separate ? "Download ZIP" : "Download document"}
                  </Button>
                </>}
              </div>}
            </div>

            <p className="text-[11px] text-muted-foreground">
              Large packs may take a minute or two. Keep this tab open.
            </p>
          </Card>
        </div>
      </div>

      <ExportProgressDialog
        open={dialogOpen}
        events={progress}
        done={done}
        error={error}
        onClose={() => setDialogOpen(false)}
      />

      <Dialog open={viewerOpen} onOpenChange={(o) => { if (!o) closeViewer(); }}>
        <DialogContent className="max-w-[95vw] w-[95vw] h-[90vh] p-0 flex flex-col gap-0">
          <div className="flex items-center gap-3 px-4 py-2 border-b bg-card">
            <h2 className="font-semibold text-sm">{viewerTitle}</h2>
            <div className="ml-auto flex items-center gap-2">
              {viewerUrl && (
                <a
                  href={viewerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open in new tab
                </a>
              )}
              <Button size="sm" variant="ghost" onClick={closeViewer}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          {viewerUrl && (
            <iframe
              src={viewerUrl}
              title={viewerTitle}
              className="flex-1 w-full border-0"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
