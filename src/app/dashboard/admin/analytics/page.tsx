"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Loader2, TrendingUp, Users, Briefcase, FileText } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState("30");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/analytics?days=${days}`)
      .then(res => res.json())
      .then(d => {
        if (!d.error) setData(d);
      })
      .finally(() => setLoading(false));
  }, [days]);

  if (loading && !data) {
    return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  const formatChartData = () => {
    if (!data?.snapshots) return [];
    return data.snapshots.map((s: any) => ({
      date: new Date(s.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      Users: s.totalUsers,
      Jobs: s.totalJobs,
      Applications: s.totalApplications,
      Hires: s.totalHires
    }));
  };

  const chartData = formatChartData();

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-brand-navy">Platform Analytics</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Time Range:</span>
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-32 bg-white">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 Days</SelectItem>
              <SelectItem value="30">Last 30 Days</SelectItem>
              <SelectItem value="90">Last 90 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {chartData.length > 0 ? (
        <Card className="border-brand-navy/10 shadow-sm col-span-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-brand-navy">
              <TrendingUp className="w-5 h-5 text-brand-cyan" />
              Growth Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="Users" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Jobs" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Applications" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Hires" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="text-center p-8 bg-slate-50 border border-dashed rounded-xl">
          <p className="text-muted-foreground">No snapshot data available for this range. Ensure the daily analytics cron is running.</p>
        </div>
      )}

      {data?.breakdowns && (
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <Card className="border-brand-navy/10 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Applications by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.breakdowns.applicationsByStatus}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                    <XAxis dataKey="status" tick={{fontSize: 12}} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-brand-navy/10 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Top Agencies (by Hires)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.breakdowns.topAgencies.length > 0 ? (
                  data.breakdowns.topAgencies.map((agency: any, i: number) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border">
                      <span className="font-semibold">{agency.name}</span>
                      <span className="text-brand-cyan font-bold">{agency.completedHires} Hires</span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center">No hires recorded yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
