import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { factoryApi } from "../services/api";
import { socket } from "../services/socket";
import {
  INITIAL_MACHINES,
  INITIAL_ALERTS,
  INITIAL_PRODUCTION,
  INITIAL_INVENTORY,
  INITIAL_AGENT_LOGS,
  INITIAL_APPROVALS,
  INITIAL_AUDIT_TIMELINE,
} from "../services/mockData";

const FactoryContext = createContext(null);
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== "false";

export function FactoryProvider({ children }) {
  const [machines, setMachines] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [production, setProduction] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [agentLogs, setAgentLogs] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [lastSync, setLastSync] = useState(new Date().toISOString());

  const loadInitialState = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (USE_MOCK) {
        await new Promise((r) => setTimeout(r, 350));
        setMachines(INITIAL_MACHINES);
        setAlerts(INITIAL_ALERTS);
        setProduction(INITIAL_PRODUCTION);
        setInventory(INITIAL_INVENTORY);
        setAgentLogs(INITIAL_AGENT_LOGS);
        setApprovals(INITIAL_APPROVALS);
        setAuditLogs(INITIAL_AUDIT_TIMELINE);
        setSocketConnected(true);
      } else {
        const [mRes, aRes, pRes, iRes, agRes, apRes, auRes] = await Promise.all([
          factoryApi.getMachines(),
          factoryApi.getAlerts(),
          factoryApi.getProduction(),
          factoryApi.getInventory(),
          factoryApi.getAgentLogs(),
          factoryApi.getApprovals(),
          factoryApi.getAuditTimeline(),
        ]);
        setMachines(mRes);
        setAlerts(aRes);
        setProduction(pRes);
        setInventory(iRes);
        setAgentLogs(agRes);
        setApprovals(apRes);
        setAuditLogs(auRes);
      }
      setLastSync(new Date().toISOString());
    } catch (err) {
      setError(err.message || "Failed to connect to FactoryMind control backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialState();

    if (USE_MOCK) {
      const interval = setInterval(() => {
        const nowStr = new Date().toLocaleTimeString("en-IN", {
          hour12: false,
          minute: "2-digit",
          second: "2-digit",
        });

        setMachines((prev) =>
          prev.map((m) => {
            const tempDelta = Number((Math.random() * 1.4 - 0.7).toFixed(1));
            const vibDelta = Number((Math.random() * 0.24 - 0.12).toFixed(2));
            const powerDelta = Number((Math.random() * 1.2 - 0.6).toFixed(1));

            const nextTemp = Math.max(40, Number((m.temperature + tempDelta).toFixed(1)));
            const nextVib = Math.max(0.2, Number((m.vibration + vibDelta).toFixed(2)));
            const nextPower = Math.max(5, Number((m.powerKw + powerDelta).toFixed(1)));

            const nextHistory = [
              ...m.telemetryHistory.slice(-19),
              { time: nowStr, temperature: nextTemp, vibration: nextVib, powerKw: nextPower },
            ];

            return {
              ...m,
              temperature: nextTemp,
              vibration: nextVib,
              powerKw: nextPower,
              telemetryHistory: nextHistory,
            };
          })
        );
        setLastSync(new Date().toISOString());
      }, 2500);

      return () => clearInterval(interval);
    }

    socket.connect();

    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);

    const onTelemetryUpdate = (payload) => {
      setMachines((prev) =>
        prev.map((m) => {
          if (m.id !== payload.machineId) return m;
          const timeLabel = new Date(payload.timestamp || Date.now()).toLocaleTimeString("en-IN", {
            hour12: false,
            minute: "2-digit",
            second: "2-digit",
          });
          return {
            ...m,
            temperature: payload.temperature ?? m.temperature,
            vibration: payload.vibration ?? m.vibration,
            rpm: payload.rpm ?? m.rpm,
            powerKw: payload.powerKw ?? m.powerKw,
            telemetryHistory: [
              ...m.telemetryHistory.slice(-19),
              {
                time: timeLabel,
                temperature: payload.temperature ?? m.temperature,
                vibration: payload.vibration ?? m.vibration,
                powerKw: payload.powerKw ?? m.powerKw,
              },
            ],
          };
        })
      );
      setLastSync(new Date().toISOString());
    };

    const onMachineStatus = (payload) => {
      setMachines((prev) =>
        prev.map((m) =>
          m.id === payload.machineId
            ? { ...m, status: payload.status, healthScore: payload.healthScore ?? m.healthScore }
            : m
        )
      );
    };

    const onProductionUpdate = (payload) => {
      setProduction((prev) => ({ ...prev, ...payload }));
    };

    const onInventoryUpdate = (payload) => {
      if (Array.isArray(payload)) {
        setInventory(payload);
      } else if (payload?.sku) {
        setInventory((prev) =>
          prev.map((item) => (item.sku === payload.sku ? { ...item, ...payload } : item))
        );
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("telemetry:update", onTelemetryUpdate);
    socket.on("machine:status", onMachineStatus);
    socket.on("production:update", onProductionUpdate);
    socket.on("inventory:update", onInventoryUpdate);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("telemetry:update", onTelemetryUpdate);
      socket.off("machine:status", onMachineStatus);
      socket.off("production:update", onProductionUpdate);
      socket.off("inventory:update", onInventoryUpdate);
      socket.disconnect();
    };
  }, [loadInitialState]);

  const acknowledgeAlert = async (alertId) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)));
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now().toString().slice(-4)}`,
        actor: "Operator (Console)",
        type: "ALERT_ACK",
        summary: `Acknowledged alert ${alertId}`,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
    if (!USE_MOCK) {
      await factoryApi.acknowledgeAlert(alertId);
    }
  };

  const handleApprovalDecision = async (approvalId, decision) => {
    const targetItem = approvals.find((a) => a.id === approvalId);
    setApprovals((prev) =>
      prev.map((item) => (item.id === approvalId ? { ...item, status: decision } : item))
    );
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now().toString().slice(-4)}`,
        actor: "Human Supervisor",
        type: "APPROVAL_ACTION",
        summary: `${decision} action [${approvalId}]: ${targetItem?.title || ""}`,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
    if (!USE_MOCK) {
      await factoryApi.resolveApproval(approvalId, decision);
    }
  };

  return (
    <FactoryContext.Provider
      value={{
        machines,
        alerts,
        production,
        inventory,
        agentLogs,
        approvals,
        auditLogs,
        loading,
        error,
        socketConnected,
        lastSync,
        isMockMode: USE_MOCK,
        refreshAll: loadInitialState,
        acknowledgeAlert,
        handleApprovalDecision,
      }}
    >
      {children}
    </FactoryContext.Provider>
  );
}

export const useFactory = () => {
  const ctx = useContext(FactoryContext);
  if (!ctx) throw new Error("useFactory must be used within FactoryProvider");
  return ctx;
};
