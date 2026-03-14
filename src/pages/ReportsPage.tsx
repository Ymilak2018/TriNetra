import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FilePlus,
  FileText,
  Eye,
  Download,
  Send,
  ChevronRight,
  TrendingDown,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getReports, generateReport, downloadPdf, emailReport } from '@/api/reports';
import { getCampaigns } from '@/api/campaigns';
import { getClients } from '@/api/clients';
import type { Report, Campaign, Client } from '@/types';
import { formatDate, formatRelativeTime } from '@/utils/formatters';
import { showSuccess, showError } from '@/utils/toast';
import { triggerPdfDownload } from '@/utils/download';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reports, setReports] = useState<Report[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isViewSheetOpen, setIsViewSheetOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [generating, setGenerating] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);

  // Form states
  const [genCampaignId, setGenCampaignId] = useState<string>('');
  const [genReportType, setGenReportType] = useState<'technical' | 'executive'>('technical');
  const [emailFormData, setEmailFormData] = useState({ to: '', subject: '', message: '' });

  useEffect(() => {
    const campaignId = searchParams.get('campaign_id');
    if (campaignId) {
      setGenCampaignId(campaignId);
      setIsGenerateModalOpen(true);
    }

    async function fetchData() {
      setLoading(true);
      try {
        const [reportsRes, campaignsRes, clientsRes] = await Promise.all([
          getReports(),
          getCampaigns({ status: 'completed', limit: 100 }),
          getClients({ limit: 100 }),
        ]);
        setReports(reportsRes.items);
        setCampaigns(campaignsRes.items);
        setClients(clientsRes.items);
      } catch (_) {
        showError('Failed to load reports data');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [searchParams]);

  const handleGenerate = async () => {
    if (!genCampaignId) {
      showError('Please select a campaign');
      return;
    }
    setGenerating(true);
    try {
      const newReport = await generateReport(genCampaignId, genReportType);
      setReports((prev) => [newReport, ...prev]);
      showSuccess('Report generated successfully');
      setIsGenerateModalOpen(false);
      setSearchParams({});
    } catch (_) {
      showError('Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const handleView = (report: Report) => {
    setSelectedReport(report);
    setIsViewSheetOpen(true);
  };

  const handleDownload = async (report: Report) => {
    setDownloadingId(report.id);
    try {
      const blob = await downloadPdf(report.id);
      triggerPdfDownload(blob, `report-${report.id}.pdf`);
      showSuccess('PDF downloaded');
    } catch (_) {
      showError('Failed to download PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleOpenEmail = (report: Report) => {
    const campaign = campaigns.find((c) => c.id === report.campaign_id);
    const client = clients.find((c) => c.id === report.client_id);
    setSelectedReport(report);
    setEmailFormData({
      to: client?.contact_email || '',
      subject: `Security Assessment Report — ${campaign?.name || report.campaign_id}`,
      message: 'Please find attached your security assessment report. Review the findings and remediation recommendations at your earliest convenience.',
    });
    setIsEmailModalOpen(true);
  };

  const handleSendEmail = async () => {
    if (!selectedReport) return;
    setSendingEmail(true);
    try {
      await emailReport(selectedReport.id, emailFormData);
      setReports((prev) =>
        prev.map((r) =>
          r.id === selectedReport.id ? { ...r, emailed_at: new Date().toISOString() } : r
        )
      );
      showSuccess('Email sent successfully');
      setIsEmailModalOpen(false);
    } catch (_) {
      showError('Failed to send email');
    } finally {
      setSendingEmail(false);
    }
  };

  const campaignMap = useMemo(() => {
    return new Map(campaigns.map((c) => [c.id, c]));
  }, [campaigns]);

  const clientMap = useMemo(() => {
    return new Map(clients.map((c) => [c.id, c]));
  }, [clients]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Reports</h1>
        <Button onClick={() => setIsGenerateModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700">
          <FilePlus className="mr-2 h-4 w-4" /> Generate Report
        </Button>
      </div>

      <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-[hsl(var(--border))] hover:bg-transparent">
              <TableHead className="text-xs uppercase font-bold text-slate-500">Type</TableHead>
              <TableHead className="text-xs uppercase font-bold text-slate-500">Campaign</TableHead>
              <TableHead className="text-xs uppercase font-bold text-slate-500">Client</TableHead>
              <TableHead className="text-xs uppercase font-bold text-slate-500">Generated</TableHead>
              <TableHead className="text-xs uppercase font-bold text-slate-500">Emailed</TableHead>
              <TableHead className="text-right text-xs uppercase font-bold text-slate-500">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-[hsl(var(--border))] hover:bg-transparent">
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : reports.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-[400px] text-center">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <FileText size={48} className="text-slate-700" />
                    <div className="space-y-1">
                      <p className="text-lg font-semibold text-white">No reports yet</p>
                      <p className="text-sm text-slate-500">Generate one from a completed campaign.</p>
                    </div>
                    <Button onClick={() => setIsGenerateModalOpen(true)} variant="outline" className="mt-2 border-indigo-500/50 text-indigo-400 hover:bg-indigo-500/10">
                      Generate Report
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              reports.map((report) => (
                <TableRow key={report.id} className="border-[hsl(var(--border))] group">
                  <TableCell>
                    <Badge variant={report.report_type === 'technical' ? 'indigo' : 'green'} className="capitalize">
                      {report.report_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium text-slate-200">
                    {campaignMap.get(report.campaign_id)?.name || report.campaign_id}
                  </TableCell>
                  <TableCell className="text-slate-400">
                    {clientMap.get(report.client_id)?.name || report.client_id}
                  </TableCell>
                  <TableCell className="text-slate-400">
                    {formatDate(report.created_at)}
                  </TableCell>
                  <TableCell className="text-slate-400">
                    {report.emailed_at ? formatRelativeTime(report.emailed_at) : <span className="opacity-50">Not sent</span>}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleView(report)} className="h-8 w-8 text-slate-400 hover:text-white">
                        <Eye size={16} />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDownload(report)} 
                        className="h-8 w-8 text-slate-400 hover:text-white"
                        disabled={downloadingId === report.id}
                      >
                        <Download size={16} className={downloadingId === report.id ? 'animate-bounce' : ''} />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEmail(report)} className="h-8 w-8 text-slate-400 hover:text-white">
                        <Send size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Generate Modal */}
      <Dialog open={isGenerateModalOpen} onOpenChange={setIsGenerateModalOpen}>
        <DialogContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl text-white">Generate Report</DialogTitle>
            <DialogDescription className="text-slate-400">
              Select a completed campaign and the type of report you wish to generate.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Campaign</label>
              <Select value={genCampaignId} onValueChange={setGenCampaignId}>
                <SelectTrigger className="bg-[var(--background)] border-[hsl(var(--border))] text-white">
                  <SelectValue placeholder="Select completed campaign" />
                </SelectTrigger>
                <SelectContent className="bg-[var(--background)] border-[hsl(var(--border))] text-white">
                  {campaigns.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} — {clientMap.get(c.client_id)?.name} ({formatDate(c.completed_at!)})
                    </SelectItem>
                  ))}
                  {campaigns.length === 0 && (
                    <p className="p-2 text-xs text-slate-500">No completed campaigns found</p>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Report Type</label>
              <div className="grid grid-cols-2 gap-4">
                <div
                  onClick={() => setGenReportType('technical')}
                  className={cn(
                    "cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 bg-[var(--background)]",
                    genReportType === 'technical' ? "border-indigo-500 ring-1 ring-indigo-500" : "border-[hsl(var(--border))] hover:border-slate-700"
                  )}
                >
                  <p className="font-bold text-white mb-1">Technical</p>
                  <p className="text-[10px] leading-relaxed text-slate-500">
                    Detailed findings, vulnerability details, and technical remediation steps.
                  </p>
                </div>
                <div
                  onClick={() => setGenReportType('executive')}
                  className={cn(
                    "cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 bg-[var(--background)]",
                    genReportType === 'executive' ? "border-emerald-500 ring-1 ring-emerald-500" : "border-[hsl(var(--border))] hover:border-slate-700"
                  )}
                >
                  <p className="font-bold text-white mb-1">Executive</p>
                  <p className="text-[10px] leading-relaxed text-slate-500">
                    High-level risk summary and business impact for stakeholders.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={handleGenerate} 
              disabled={generating || !genCampaignId}
              className="w-full bg-indigo-600 hover:bg-indigo-700 h-10"
            >
              {generating ? 'Generating...' : 'Generate Report'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Sheet */}
      <Sheet open={isViewSheetOpen} onOpenChange={setIsViewSheetOpen}>
        <SheetContent side="right" className="w-full sm:max-w-[600px] bg-[var(--background)] border-l-[hsl(var(--border))] p-0 overflow-y-auto">
          {selectedReport && (
            <div className="flex flex-col h-full">
              <SheetHeader className="p-8 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]/50">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={selectedReport.report_type === 'technical' ? 'indigo' : 'green'}>
                    {selectedReport.report_type} Report
                  </Badge>
                  <span className="text-xs text-slate-500 font-mono">ID: {selectedReport.id}</span>
                </div>
                <SheetTitle className="text-2xl font-bold text-white">
                  {campaignMap.get(selectedReport.campaign_id)?.name || 'Security Assessment Report'}
                </SheetTitle>
                <p className="text-sm text-slate-500">Generated on {formatDate(selectedReport.created_at)}</p>
              </SheetHeader>

              <div className="flex-1 p-8 space-y-10">
                {/* Executive Summary */}
                <section className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Executive Summary</h3>
                  <p className="text-slate-300 leading-relaxed">
                    {(selectedReport.content as any).executive_summary}
                  </p>
                </section>

                <div className="grid grid-cols-2 gap-8">
                  {/* Risk Breakdown */}
                  <section className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Risk Breakdown</h3>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries((selectedReport.content as any).risk_breakdown).map(([sev, count]) => (
                        <div key={sev} className="flex flex-col items-center bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-lg px-3 py-2 min-w-[70px]">
                          <span className="text-[10px] uppercase font-bold text-slate-500">{sev}</span>
                          <span className={cn(
                            "text-lg font-bold",
                            sev === 'critical' ? 'text-red-500' :
                            sev === 'high' ? 'text-orange-500' :
                            sev === 'medium' ? 'text-amber-500' :
                            sev === 'low' ? 'text-blue-500' : 'text-slate-400'
                          )}>
                            {count as number}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Attack Findings */}
                  <section className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Attack Findings</h3>
                    <div className="space-y-2">
                      {Object.entries((selectedReport.content as any).attack_findings).map(([type, count]) => (
                        <div key={type} className="flex items-center justify-between text-xs py-1 border-b border-[hsl(var(--border))]/50 last:border-0">
                          <span className="text-slate-400 capitalize">{type.replace('_', ' ')}</span>
                          <span className="font-bold text-white">{count as number}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                {/* Top Vulnerabilities */}
                <section className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <ShieldAlert size={14} className="text-red-500" />
                    Top Vulnerabilities
                  </h3>
                  <div className="space-y-2">
                    {(selectedReport.content as any).top_vulnerabilities.map((v: string, i: number) => (
                      <div key={i} className="flex gap-3 text-sm bg-red-500/5 border border-red-500/10 rounded-lg p-3">
                        <span className="text-red-500 font-bold">{i + 1}.</span>
                        <span className="text-slate-300">{v}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* AI Recommendations */}
                <section className="space-y-4">
                  <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-2">
                      <TrendingDown size={14} />
                      AI Recommendations
                    </h3>
                    <div className="space-y-3">
                      {selectedReport.ai_recommendations 
                        ? selectedReport.ai_recommendations.split('\n').filter(r => r.trim()).map((rec, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <ChevronRight size={14} className="text-indigo-500 mt-1 flex-shrink-0" />
                            <p className="text-sm text-slate-300 leading-relaxed">{rec}</p>
                          </div>
                        ))
                        : <p className="text-xs text-slate-500 italic px-6 py-2">No AI recommendations available for this report.</p>
                      }
                    </div>
                  </div>
                </section>
              </div>

              <div className="p-8 border-t border-[hsl(var(--border))] bg-[hsl(var(--card))]/50 grid grid-cols-2 gap-4">
                <Button onClick={() => handleDownload(selectedReport)} variant="outline" className="border-[hsl(var(--border))] hover:bg-white/5">
                  <Download className="mr-2 h-4 w-4" /> Download PDF
                </Button>
                <Button onClick={() => handleOpenEmail(selectedReport)} className="bg-indigo-600 hover:bg-indigo-700">
                  <Send className="mr-2 h-4 w-4" /> Email to Client
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Email Modal */}
      <Dialog open={isEmailModalOpen} onOpenChange={setIsEmailModalOpen}>
        <DialogContent className="bg-[hsl(var(--card))] border-[hsl(var(--border))] sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl text-white">Email Report</DialogTitle>
            <DialogDescription className="text-slate-400">
              Send the assessment report directly to the client's registered security contact.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">To</label>
              <Input 
                value={emailFormData.to} 
                onChange={e => setEmailFormData(prev => ({ ...prev, to: e.target.value }))}
                className="bg-[var(--background)] border-[hsl(var(--border))] text-white"
                placeholder="client@email.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Subject</label>
              <Input 
                value={emailFormData.subject} 
                onChange={e => setEmailFormData(prev => ({ ...prev, subject: e.target.value }))}
                className="bg-[var(--background)] border-[hsl(var(--border))] text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Message</label>
              <textarea 
                value={emailFormData.message} 
                onChange={e => setEmailFormData(prev => ({ ...prev, message: e.target.value }))}
                rows={4}
                className="w-full bg-[var(--background)] border border-[hsl(var(--border))] rounded-md p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={handleSendEmail} 
              disabled={sendingEmail}
              className="w-full bg-indigo-600 hover:bg-indigo-700"
            >
              {sendingEmail ? 'Sending...' : 'Send Email'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
