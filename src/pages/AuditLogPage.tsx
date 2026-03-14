import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  FilterX,
  ExternalLink,
} from 'lucide-react';
import { getAuditLogs } from '@/api/audit';
import type { AuditLog } from '@/types';
import { formatDate, formatRelativeTime, truncate } from '@/utils/formatters';
import { showError } from '@/utils/toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const ACTIONS = [
  { value: 'client.created', label: 'Client Created' },
  { value: 'client.updated', label: 'Client Updated' },
  { value: 'campaign.created', label: 'Campaign Created' },
  { value: 'campaign.started', label: 'Campaign Started' },
  { value: 'campaign.completed', label: 'Campaign Completed' },
  { value: 'report.generated', label: 'Report Generated' },
  { value: 'report.emailed', label: 'Report Emailed' },
  { value: 'admin.login', label: 'Admin Login' },
];

const ENTITIES = [
  { value: 'client', label: 'Client' },
  { value: 'campaign', label: 'Campaign' },
  { value: 'report', label: 'Report' },
  { value: 'admin', label: 'Admin' },
];

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Filters
  const [action, setAction] = useState<string>('all');
  const [entityType, setEntityType] = useState<string>('all');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAuditLogs({
        action: action === 'all' ? undefined : action,
        entity_type: entityType === 'all' ? undefined : entityType,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        page,
        limit: 20,
      });
      setLogs(res.items);
      setTotalPages(res.total_pages);
      setTotal(res.total);
    } catch (err) {
      showError('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [action, entityType, fromDate, toDate, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLogs();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchLogs]);

  const clearFilters = () => {
    setAction('all');
    setEntityType('all');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const getActionBadgeVariant = (action: string) => {
    if (action.includes('.created')) return 'indigo';
    if (action.includes('.updated')) return 'secondary';
    if (action.includes('.deleted')) return 'destructive';
    if (action.includes('.started') || action.includes('.completed')) return 'green';
    if (action.includes('login')) return 'default';
    return 'outline';
  };

  const entityLink = (type: string, id: string) => {
    if (type === 'campaign') return `/campaigns/${id}`;
    if (type === 'client') return `/clients/${id}`;
    return null;
  };

  const hasActiveFilters = action !== 'all' || entityType !== 'all' || fromDate || toDate;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Audit Log</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4">
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Action Type</label>
          <Select value={action} onValueChange={setAction}>
            <SelectTrigger className="bg-[var(--background)] border-[hsl(var(--border))] text-white h-9">
              <SelectValue placeholder="All Actions" />
            </SelectTrigger>
            <SelectContent className="bg-[var(--background)] border-[hsl(var(--border))] text-white">
              <SelectItem value="all">All Actions</SelectItem>
              {ACTIONS.map((a) => (
                <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Entity Type</label>
          <Select value={entityType} onValueChange={setEntityType}>
            <SelectTrigger className="bg-[var(--background)] border-[hsl(var(--border))] text-white h-9">
              <SelectValue placeholder="All Entities" />
            </SelectTrigger>
            <SelectContent className="bg-[var(--background)] border-[hsl(var(--border))] text-white">
              <SelectItem value="all">All Entities</SelectItem>
              {ENTITIES.map((e) => (
                <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">From</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full bg-[var(--background)] border border-[hsl(var(--border))] rounded-md h-9 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">To</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full bg-[var(--background)] border border-[hsl(var(--border))] rounded-md h-9 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <Button
              variant="ghost"
              onClick={clearFilters}
              className="h-9 px-3 text-xs text-slate-400 hover:text-white"
            >
              <FilterX className="mr-2 h-3 w-3" /> Clear
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] overflow-hidden">
        <TooltipProvider>
          <Table>
            <TableHeader>
              <TableRow className="border-[hsl(var(--border))] hover:bg-transparent">
                <TableHead className="text-xs uppercase font-bold text-slate-500">Timestamp</TableHead>
                <TableHead className="text-xs uppercase font-bold text-slate-500">Admin</TableHead>
                <TableHead className="text-xs uppercase font-bold text-slate-500">Action</TableHead>
                <TableHead className="text-xs uppercase font-bold text-slate-500">Entity</TableHead>
                <TableHead className="text-xs uppercase font-bold text-slate-500">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i} className="border-[hsl(var(--border))] hover:bg-transparent">
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  </TableRow>
                ))
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-[400px] text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <ClipboardList size={48} className="text-slate-700" />
                      <div className="space-y-1">
                        <p className="text-lg font-semibold text-white">No entries found</p>
                        <p className="text-sm text-slate-500">
                          {hasActiveFilters ? 'Try adjusting your filters.' : 'No activity recorded yet.'}
                        </p>
                      </div>
                      {hasActiveFilters && (
                        <Button onClick={clearFilters} variant="outline" className="mt-2 border-slate-700">
                          Clear Filters
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id} className="border-[hsl(var(--border))]">
                    <TableCell>
                      <Tooltip>
                        <TooltipTrigger className="text-xs text-slate-300 hover:text-white transition-colors">
                          {formatRelativeTime(log.timestamp)}
                        </TooltipTrigger>
                        <TooltipContent side="top" className="bg-[hsl(var(--popover))] border-[hsl(var(--border))] text-xs">
                          {formatDate(log.timestamp)}
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="text-slate-400 text-xs font-medium">
                      {log.admin_id ? 'Admin' : 'System'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getActionBadgeVariant(log.action)} className="text-[10px] px-2 py-0 border-opacity-50">
                        {log.action.split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-500 uppercase">{log.entity_type}</span>
                        {entityLink(log.entity_type, log.entity_id) ? (
                          <Link
                            to={entityLink(log.entity_type, log.entity_id)!}
                            className="text-xs font-mono text-indigo-400 hover:underline flex items-center gap-1"
                          >
                            {truncate(log.entity_id, 8)}
                            <ExternalLink size={10} />
                          </Link>
                        ) : (
                          <span className="text-xs font-mono text-slate-500">{truncate(log.entity_id, 8)}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Tooltip>
                        <TooltipTrigger className="text-xs text-slate-400 truncate max-w-[200px] block text-left">
                          {truncate(JSON.stringify(log.details), 60)}
                        </TooltipTrigger>
                        <TooltipContent side="left" className="bg-[hsl(var(--popover))] border-[hsl(var(--border))] p-4 max-w-sm rounded-lg shadow-xl">
                          <pre className="text-[10px] font-mono leading-relaxed overflow-x-auto text-slate-300">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TooltipProvider>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-4">
          <p className="text-xs text-slate-500">
            Showing entries <span className="font-bold text-slate-300">{(page - 1) * 20 + 1}</span>–
            <span className="font-bold text-slate-300">{Math.min(page * 20, total)}</span> of{' '}
            <span className="font-bold text-slate-300">{total}</span>
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="h-8 w-8 p-0 border-[hsl(var(--border))] hover:bg-white/5 disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </Button>
            <div className="text-xs font-bold text-white bg-[var(--background)] border border-[hsl(var(--border))] rounded px-3 h-8 flex items-center">
              {page} / {totalPages}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="h-8 w-8 p-0 border-[hsl(var(--border))] hover:bg-white/5 disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
