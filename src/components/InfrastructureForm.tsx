"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

const infrastructureSchema = z.object({
  pcSpecs: z.string().min(1, "PC Specs are required"),
  internetType: z.string().min(1, "Internet type is required"),
  internetSpeedMbps: z.coerce.number().positive("Internet speed must be positive").optional().or(z.literal("")),
  ramGb: z.coerce.number().positive("RAM must be positive").max(512, "RAM value is unrealistically high"),
  hasHeadset: z.boolean(),
  hasBackupInternet: z.boolean(),
  backupInternetDetails: z.string().optional(),
  hasBackupPower: z.boolean(),
  backupPowerDetails: z.string().optional(),
  workspaceDescription: z.string().min(1, "Workspace description is required")
});

type InfrastructureFormValues = z.infer<typeof infrastructureSchema>;

export function InfrastructureForm() {
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm<InfrastructureFormValues>({
    resolver: zodResolver(infrastructureSchema),
    defaultValues: {
      pcSpecs: "",
      internetType: "",
      internetSpeedMbps: "",
      ramGb: 8,
      hasHeadset: false,
      hasBackupInternet: false,
      backupInternetDetails: "",
      hasBackupPower: false,
      backupPowerDetails: "",
      workspaceDescription: ""
    },
  });

  useEffect(() => {
    fetch("/api/workers/me/infrastructure")
      .then(res => res.json())
      .then(data => {
        if (data && !data.error) {
          form.reset({
            ...data,
            internetSpeedMbps: data.internetSpeedMbps || "",
            backupInternetDetails: data.backupInternetDetails || "",
            backupPowerDetails: data.backupPowerDetails || ""
          });
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [form]);

  const onSubmit = async (data: InfrastructureFormValues) => {
    try {
      const payload = {
        ...data,
        internetSpeedMbps: data.internetSpeedMbps === "" ? null : Number(data.internetSpeedMbps)
      };

      const res = await fetch("/api/workers/me/infrastructure", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to save infrastructure details");
      
      toast.success("Infrastructure details saved successfully");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin w-6 h-6" /></div>;
  }

  const hasBackupInternet = form.watch("hasBackupInternet");
  const hasBackupPower = form.watch("hasBackupPower");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="pcSpecs"
            render={({ field }) => (
              <FormItem>
                <FormLabel>PC / Laptop Specs</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. MacBook Pro M1, Dell XPS 15" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="ramGb"
            render={({ field }) => (
              <FormItem>
                <FormLabel>RAM (GB)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="8" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="internetType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Primary Internet Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Fiber">Fiber</SelectItem>
                    <SelectItem value="Cable">Cable</SelectItem>
                    <SelectItem value="DSL">DSL</SelectItem>
                    <SelectItem value="Mobile">Mobile/Cellular</SelectItem>
                    <SelectItem value="Satellite">Satellite (e.g. Starlink)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="internetSpeedMbps"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Download Speed (Mbps)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="100" {...field} />
                </FormControl>
                <FormDescription>Optional. A verified speed test will be added in the future.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-4 border rounded-md p-4 bg-muted/20">
          <FormField
            control={form.control}
            name="hasHeadset"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>I have a professional noise-canceling headset</FormLabel>
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="hasBackupInternet"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>I have a backup internet connection</FormLabel>
                </div>
              </FormItem>
            )}
          />

          {hasBackupInternet && (
            <FormField
              control={form.control}
              name="backupInternetDetails"
              render={({ field }) => (
                <FormItem className="ml-7">
                  <FormLabel>Backup Internet Details</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. 5G Mobile Hotspot (Smart/Globe)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="hasBackupPower"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>I have backup power (UPS or Generator)</FormLabel>
                </div>
              </FormItem>
            )}
          />

          {hasBackupPower && (
            <FormField
              control={form.control}
              name="backupPowerDetails"
              render={({ field }) => (
                <FormItem className="ml-7">
                  <FormLabel>Backup Power Details</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. 1000VA UPS, good for 4 hours" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <FormField
          control={form.control}
          name="workspaceDescription"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Workspace Environment</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe your working area (e.g. Dedicated home office, quiet, no background noise)"
                  className="resize-none"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Infrastructure
        </Button>
      </form>
    </Form>
  );
}
