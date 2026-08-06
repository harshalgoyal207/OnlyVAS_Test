import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Monitor, Wifi, Zap, Headphones, CheckCircle2, AlertCircle } from "lucide-react";

interface InfrastructureCheck {
  pcSpecs: string;
  internetType: string;
  internetSpeedMbps: number | null;
  ramGb: number;
  hasHeadset: boolean;
  hasBackupInternet: boolean;
  backupInternetDetails: string | null;
  hasBackupPower: boolean;
  backupPowerDetails: string | null;
  workspaceDescription: string;
  lastUpdated: string;
}

export function InfrastructureDisplay({ infrastructure }: { infrastructure: InfrastructureCheck | null }) {
  if (!infrastructure) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
          <AlertCircle className="w-8 h-8 mb-2" />
          <p>Infrastructure info not provided.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-xl flex items-center gap-2">
            Workspace & Equipment
          </CardTitle>
          <CardDescription>
            Last updated: {new Date(infrastructure.lastUpdated).toLocaleDateString()}
          </CardDescription>
        </div>
        <Badge variant="secondary" className="flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Manually Entered
        </Badge>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <Monitor className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm">Computer Specs</h4>
              <p className="text-sm text-muted-foreground">{infrastructure.pcSpecs}</p>
              <p className="text-sm text-muted-foreground">{infrastructure.ramGb} GB RAM</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Wifi className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm">Internet Connection</h4>
              <p className="text-sm text-muted-foreground">{infrastructure.internetType}</p>
              {infrastructure.internetSpeedMbps && (
                <p className="text-sm text-muted-foreground">{infrastructure.internetSpeedMbps} Mbps Download</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div className="flex items-center gap-2 text-sm">
            {infrastructure.hasHeadset ? (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            ) : (
              <AlertCircle className="w-4 h-4 text-muted-foreground" />
            )}
            <span className={infrastructure.hasHeadset ? "" : "text-muted-foreground line-through"}>
              Noise-canceling Headset
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            {infrastructure.hasBackupInternet ? (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            ) : (
              <AlertCircle className="w-4 h-4 text-muted-foreground" />
            )}
            <div className="flex flex-col">
              <span className={infrastructure.hasBackupInternet ? "" : "text-muted-foreground line-through"}>
                Backup Internet
              </span>
              {infrastructure.hasBackupInternet && infrastructure.backupInternetDetails && (
                <span className="text-xs text-muted-foreground">{infrastructure.backupInternetDetails}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            {infrastructure.hasBackupPower ? (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            ) : (
              <AlertCircle className="w-4 h-4 text-muted-foreground" />
            )}
            <div className="flex flex-col">
              <span className={infrastructure.hasBackupPower ? "" : "text-muted-foreground line-through"}>
                Backup Power
              </span>
              {infrastructure.hasBackupPower && infrastructure.backupPowerDetails && (
                <span className="text-xs text-muted-foreground">{infrastructure.backupPowerDetails}</span>
              )}
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-sm mb-1">Workspace Environment</h4>
          <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-md">
            {infrastructure.workspaceDescription}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
