import { ZoneId, DriverStatus, StaffStatus, StaffRole } from "../types";

// Helper function to generate email from name
const generateEmail = (name: string): string => {
  return (
    name.toLowerCase().replace(/\s+/g, ".").replace(/\./g, ".") + "@resort.com"
  );
};

// Helper function to generate phone
const generatePhone = (index: number): string => {
  return `+1-555-${String(1000 + index).padStart(4, "0")}`;
};

// Helper function to generate employee ID
const generateEmployeeId = (index: number): string => {
  return `EMP-${String(index).padStart(3, "0")}`;
};

// ============================================
// DRIVERS (51 total)
// ============================================

// Zone A Drivers (10)
const zoneADrivers = [
  "Alex R.",
  "Priya K.",
  "Daniel M.",
  "Noor H.",
  "Kevin S.",
  "Riya P.",
  "Omar L.",
  "Stella V.",
  "Harish R.",
  "Zane T.",
];

// Zone B Drivers (8)
const zoneBDrivers = [
  "Maria G.",
  "Jason D.",
  "Emma C.",
  "Vijay N.",
  "Chloe W.",
  "Miguel A.",
  "Nina S.",
  "Arjun T.",
];

// Zone C Drivers (9)
const zoneCDrivers = [
  "Sam L.",
  "Leah R.",
  "Carlos J.",
  "Tanvi S.",
  "Ben O.",
  "Farah M.",
  "Karan P.",
  "Julia A.",
  "Ryan K.",
];

// Zone D Drivers (14)
const zoneDDrivers = [
  "Sarah W.",
  "Milind B.",
  "George T.",
  "Priya M.",
  "Connor B.",
  "Meera S.",
  "Stephen Q.",
  "Lakshmi A.",
  "James F.",
  "Iqbal N.",
  "Simran D.",
  "Peter H.",
  "Vishwa R.",
  "Tara Y.",
];

// Zone E Drivers (6)
const zoneEDrivers = [
  "Toby H.",
  "Anika S.",
  "Omar K.",
  "Rohan P.",
  "Sophia J.",
  "Leo A.",
];

// Zone F Drivers (4)
const zoneFDrivers = ["Mia D.", "Naveen R.", "Jacob L.", "Hana P."];

// ============================================
// ZONE SUPERVISORS (6 total)
// ============================================
export const ZONE_SUPERVISORS = [
  { name: "Ramesh K.", zone: ZoneId.A },
  { name: "Olivia H.", zone: ZoneId.B },
  { name: "Mohan S.", zone: ZoneId.C },
  { name: "Clara J.", zone: ZoneId.D },
  { name: "Faizal M.", zone: ZoneId.E },
  { name: "Tina L.", zone: ZoneId.F },
];

// ============================================
// OPERATIONS MANAGER (1)
// ============================================
export const OPERATIONS_MANAGER = {
  name: "Jonathan Reed",
  email: generateEmail("Jonathan Reed"),
  phone: generatePhone(1),
  avatar: "https://i.pravatar.cc/150?img=60",
};

// ============================================
// MAINTENANCE STAFF (6)
// ============================================
export const MAINTENANCE_STAFF = [
  "Suresh P.",
  "Daniel Cho",
  "Abhinav Rao",
  "Mohd. Irfan",
  "Kavya D.",
  "George L.",
];

// ============================================
// GENERATE DRIVERS DATA
// ============================================
let driverIdCounter = 1;
let employeeIdCounter = 1;

export const generateDrivers = () => {
  const drivers: any[] = [];

  // Zone A
  zoneADrivers.forEach((name, index) => {
    drivers.push({
      id: `D${String(driverIdCounter).padStart(3, "0")}`,
      name,
      employeeId: generateEmployeeId(employeeIdCounter),
      avatar: `https://i.pravatar.cc/150?img=${driverIdCounter}`,
      status: DriverStatus.Available,
      assignedBuggy: `A${index + 1}`,
      assignedZone: ZoneId.A,
      tripsToday: Math.floor(Math.random() * 20) + 5,
      lastUpdated: `${Math.floor(Math.random() * 60)} mins ago`,
      contactNumber: generatePhone(employeeIdCounter),
      yearsExperience: Math.floor(Math.random() * 10) + 1,
      currentPickupPoint: null,
      activeRequest: null,
      hasAlerts: false,
      avgTripTime: `${(Math.random() * 5 + 3).toFixed(1)} min`,
      historicalTrips: [],
    });
    driverIdCounter++;
    employeeIdCounter++;
  });

  // Zone B
  zoneBDrivers.forEach((name, index) => {
    drivers.push({
      id: `D${String(driverIdCounter).padStart(3, "0")}`,
      name,
      employeeId: generateEmployeeId(employeeIdCounter),
      avatar: `https://i.pravatar.cc/150?img=${driverIdCounter}`,
      status: DriverStatus.Available,
      assignedBuggy: `B${index + 1}`,
      assignedZone: ZoneId.B,
      tripsToday: Math.floor(Math.random() * 20) + 5,
      lastUpdated: `${Math.floor(Math.random() * 60)} mins ago`,
      contactNumber: generatePhone(employeeIdCounter),
      yearsExperience: Math.floor(Math.random() * 10) + 1,
      currentPickupPoint: null,
      activeRequest: null,
      hasAlerts: false,
      avgTripTime: `${(Math.random() * 5 + 3).toFixed(1)} min`,
      historicalTrips: [],
    });
    driverIdCounter++;
    employeeIdCounter++;
  });

  // Zone C
  zoneCDrivers.forEach((name, index) => {
    drivers.push({
      id: `D${String(driverIdCounter).padStart(3, "0")}`,
      name,
      employeeId: generateEmployeeId(employeeIdCounter),
      avatar: `https://i.pravatar.cc/150?img=${driverIdCounter}`,
      status: DriverStatus.Available,
      assignedBuggy: `C${index + 1}`,
      assignedZone: ZoneId.C,
      tripsToday: Math.floor(Math.random() * 20) + 5,
      lastUpdated: `${Math.floor(Math.random() * 60)} mins ago`,
      contactNumber: generatePhone(employeeIdCounter),
      yearsExperience: Math.floor(Math.random() * 10) + 1,
      currentPickupPoint: null,
      activeRequest: null,
      hasAlerts: false,
      avgTripTime: `${(Math.random() * 5 + 3).toFixed(1)} min`,
      historicalTrips: [],
    });
    driverIdCounter++;
    employeeIdCounter++;
  });

  // Zone D
  zoneDDrivers.forEach((name, index) => {
    drivers.push({
      id: `D${String(driverIdCounter).padStart(3, "0")}`,
      name,
      employeeId: generateEmployeeId(employeeIdCounter),
      avatar: `https://i.pravatar.cc/150?img=${driverIdCounter}`,
      status: DriverStatus.Available,
      assignedBuggy: `D${index + 1}`,
      assignedZone: ZoneId.D,
      tripsToday: Math.floor(Math.random() * 20) + 5,
      lastUpdated: `${Math.floor(Math.random() * 60)} mins ago`,
      contactNumber: generatePhone(employeeIdCounter),
      yearsExperience: Math.floor(Math.random() * 10) + 1,
      currentPickupPoint: null,
      activeRequest: null,
      hasAlerts: false,
      avgTripTime: `${(Math.random() * 5 + 3).toFixed(1)} min`,
      historicalTrips: [],
    });
    driverIdCounter++;
    employeeIdCounter++;
  });

  // Zone E
  zoneEDrivers.forEach((name, index) => {
    drivers.push({
      id: `D${String(driverIdCounter).padStart(3, "0")}`,
      name,
      employeeId: generateEmployeeId(employeeIdCounter),
      avatar: `https://i.pravatar.cc/150?img=${driverIdCounter}`,
      status: DriverStatus.Available,
      assignedBuggy: `E${index + 1}`,
      assignedZone: ZoneId.E,
      tripsToday: Math.floor(Math.random() * 20) + 5,
      lastUpdated: `${Math.floor(Math.random() * 60)} mins ago`,
      contactNumber: generatePhone(employeeIdCounter),
      yearsExperience: Math.floor(Math.random() * 10) + 1,
      currentPickupPoint: null,
      activeRequest: null,
      hasAlerts: false,
      avgTripTime: `${(Math.random() * 5 + 3).toFixed(1)} min`,
      historicalTrips: [],
    });
    driverIdCounter++;
    employeeIdCounter++;
  });

  // Zone F
  zoneFDrivers.forEach((name, index) => {
    drivers.push({
      id: `D${String(driverIdCounter).padStart(3, "0")}`,
      name,
      employeeId: generateEmployeeId(employeeIdCounter),
      avatar: `https://i.pravatar.cc/150?img=${driverIdCounter}`,
      status: DriverStatus.Available,
      assignedBuggy: `F${index + 1}`,
      assignedZone: ZoneId.F,
      tripsToday: Math.floor(Math.random() * 20) + 5,
      lastUpdated: `${Math.floor(Math.random() * 60)} mins ago`,
      contactNumber: generatePhone(employeeIdCounter),
      yearsExperience: Math.floor(Math.random() * 10) + 1,
      currentPickupPoint: null,
      activeRequest: null,
      hasAlerts: false,
      avgTripTime: `${(Math.random() * 5 + 3).toFixed(1)} min`,
      historicalTrips: [],
    });
    driverIdCounter++;
    employeeIdCounter++;
  });

  return drivers;
};

// ============================================
// GENERATE SUPERVISORS DATA
// ============================================
let supervisorIdCounter = 1;
let supervisorEmployeeIdCounter = 100;

export const generateSupervisors = () => {
  const supervisors: any[] = [];

  // Zone Supervisors
  ZONE_SUPERVISORS.forEach(({ name, zone }) => {
    supervisors.push({
      id: `S${String(supervisorIdCounter).padStart(3, "0")}`,
      name,
      employeeId: generateEmployeeId(supervisorEmployeeIdCounter),
      avatar: `https://i.pravatar.cc/150?img=${supervisorIdCounter + 50}`,
      role: StaffRole.Supervisor,
      status: StaffStatus.Active,
      assignedBuggy: null,
      currentTask: null,
      lastUpdated: "Just now",
      contactNumber: generatePhone(supervisorEmployeeIdCounter),
      assignedZone: zone,
      supervisorType: "Supervisor",
      taskHistory: [],
    });
    supervisorIdCounter++;
    supervisorEmployeeIdCounter++;
  });

  // Assistant Supervisors (one per zone)
  const assistantSupervisors = [
    { name: "Rajesh P.", zone: ZoneId.A },
    { name: "Sophia M.", zone: ZoneId.B },
    { name: "Kiran V.", zone: ZoneId.C },
    { name: "David L.", zone: ZoneId.D },
    { name: "Anita R.", zone: ZoneId.E },
    { name: "Michael T.", zone: ZoneId.F },
  ];

  assistantSupervisors.forEach(({ name, zone }) => {
    supervisors.push({
      id: `S${String(supervisorIdCounter).padStart(3, "0")}`,
      name,
      employeeId: generateEmployeeId(supervisorEmployeeIdCounter),
      avatar: `https://i.pravatar.cc/150?img=${supervisorIdCounter + 50}`,
      role: StaffRole.Supervisor,
      status: StaffStatus.Active,
      assignedBuggy: null,
      currentTask: null,
      lastUpdated: "Just now",
      contactNumber: generatePhone(supervisorEmployeeIdCounter),
      assignedZone: zone,
      supervisorType: "Assistant Supervisor",
      taskHistory: [],
    });
    supervisorIdCounter++;
    supervisorEmployeeIdCounter++;
  });

  return supervisors;
};

// ============================================
// GENERATE MAINTENANCE STAFF DATA
// ============================================
let maintenanceIdCounter = 1;
let maintenanceEmployeeIdCounter = 200;

export const generateMaintenanceStaff = () => {
  const maintenance: any[] = [];

  // Map names to avatar image IDs (using pravatar for placeholder images)
  const avatarImageIds: Record<string, number> = {
    "Suresh P.": 60,
    "Daniel Cho": 61,
    "Abhinav Rao": 62,
    "Mohd. Irfan": 63,
    "Kavya D.": 64,
    "George L.": 65,
  };

  // Task data for each staff member
  const staffTaskData: Record<string, {
    status: StaffStatus;
    lastUpdated: string;
    tasks: Array<{
      title: string;
      status: string;
      raised: string;
      eta: string;
    }>;
  }> = {
    "Suresh P.": {
      status: StaffStatus.Active,
      lastUpdated: "Just now",
      tasks: [
        {
          title: "Battery replacement – Buggy A3",
          status: "In Progress",
          raised: "2 hours ago",
          eta: "3 hours"
        }
      ]
    },
    "Daniel Cho": {
      status: StaffStatus.Active,
      lastUpdated: "Just now",
      tasks: [
        {
          title: "Brake inspection – Buggy C7",
          status: "Assigned",
          raised: "1 hour ago",
          eta: "Pending"
        },
        {
          title: "Tyre pressure check – Buggy B2",
          status: "Scheduled",
          raised: "Today",
          eta: "2 hours"
        }
      ]
    },
    "Abhinav Rao": {
      status: StaffStatus.Active,
      lastUpdated: "Just now",
      tasks: [
        {
          title: "Control panel electronics fault – Buggy D2",
          status: "Waiting for Parts",
          raised: "5 hours ago",
          eta: "Pending parts"
        }
      ]
    },
    "Mohd. Irfan": {
      status: StaffStatus.Break,
      lastUpdated: "12 mins ago",
      tasks: [
        {
          title: "Motor inspection – Buggy B3",
          status: "Assigned",
          raised: "3 hours ago",
          eta: "6 hours"
        }
      ]
    },
    "Kavya D.": {
      status: StaffStatus.Active,
      lastUpdated: "Just now",
      tasks: [
        {
          title: "Cleaning & reset – Buggy E5",
          status: "In Progress",
          raised: "30 mins ago",
          eta: "1 hour"
        },
        {
          title: "Battery diagnostics – Buggy A9",
          status: "Queued",
          raised: "Today",
          eta: "4 hours"
        }
      ]
    },
    "George L.": {
      status: StaffStatus.Active,
      lastUpdated: "Just now",
      tasks: [
        {
          title: "Tyre replacement – Buggy F1",
          status: "In Progress",
          raised: "1 hour ago",
          eta: "2 hours"
        }
      ]
    }
  };

  // Helper function to extract buggy ID from title
  const extractBuggyId = (title: string): string => {
    const match = title.match(/Buggy\s+([A-Z]\d+)/i);
    return match ? match[1] : "";
  };

  // Helper function to determine maintenance type from title
  const getMaintenanceType = (title: string): string => {
    const lower = title.toLowerCase();
    if (lower.includes("battery")) return "Battery";
    if (lower.includes("tyre") || lower.includes("tire")) return "Tyre";
    if (lower.includes("brake")) return "Mechanical";
    if (lower.includes("cleaning")) return "Cleaning";
    if (lower.includes("electronics") || lower.includes("control panel")) return "Electrical";
    if (lower.includes("motor")) return "Mechanical";
    if (lower.includes("scheduled") || lower.includes("inspection")) return "Scheduled";
    return "Breakdown";
  };

  // Helper function to map status
  const mapTaskStatus = (status: string): "Pending" | "In Progress" | "Waiting for Parts" | "Completed" => {
    if (status === "In Progress") return "In Progress";
    if (status === "Waiting for Parts") return "Waiting for Parts";
    if (status === "Assigned" || status === "Scheduled" || status === "Queued") return "Pending";
    return "Pending";
  };

  // Helper function to determine priority
  const getPriority = (status: string, title: string): "Critical" | "High" | "Normal" | "Low" => {
    if (status === "In Progress") return "High";
    if (status === "Waiting for Parts") return "High";
    if (title.toLowerCase().includes("critical") || title.toLowerCase().includes("emergency")) return "Critical";
    return "Normal";
  };

  MAINTENANCE_STAFF.forEach((name) => {
    const taskData = staffTaskData[name] || {
      status: StaffStatus.Active,
      lastUpdated: "Just now",
      tasks: []
    };

    const taskList = taskData.tasks.map((task) => ({
      buggyId: extractBuggyId(task.title),
      issueType: task.title.split("–")[0].trim(),
      status: mapTaskStatus(task.status),
      eta: task.eta,
      priority: getPriority(task.status, task.title),
      maintenanceType: getMaintenanceType(task.title) as any,
      issueSummary: task.title,
      taskStartTime: task.raised
    }));

    const primaryBuggy = taskList.length > 0 ? taskList[0].buggyId : null;
    const currentTaskText = taskList.length > 0 ? taskList[0].issueSummary : "No assigned tasks";

    maintenance.push({
      id: `M${String(maintenanceIdCounter).padStart(3, "0")}`,
      name,
      employeeId: generateEmployeeId(maintenanceEmployeeIdCounter),
      avatar: `https://i.pravatar.cc/150?img=${avatarImageIds[name] || (maintenanceIdCounter + 100)}`,
      role: StaffRole.Maintenance,
      status: taskData.status,
      assignedBuggy: primaryBuggy,
      currentTask: currentTaskText,
      lastUpdated: taskData.lastUpdated,
      contactNumber: generatePhone(maintenanceEmployeeIdCounter),
      assignedZone: null,
      supervisorType: null,
      taskHistory: [],
      taskList: taskList,
      currentTaskPriority: taskList.length > 0 ? taskList[0].priority : undefined,
    });
    maintenanceIdCounter++;
    maintenanceEmployeeIdCounter++;
  });

  return maintenance;
};

// Export all drivers
export const ALL_DRIVERS = generateDrivers();

// Export all supervisors
export const ALL_SUPERVISORS = generateSupervisors();

// Export all maintenance staff
export const ALL_MAINTENANCE_STAFF = generateMaintenanceStaff();
