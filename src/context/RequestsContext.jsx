import { createContext, useContext, useMemo, useState } from "react";

const RequestsContext = createContext(null);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function todayLabel() {
  const d = new Date();
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

let nextRequestNumber = 12354;

const INITIAL_REQUESTS = [
  {
    id: "GMS12345",
    name: "Ram Kumar",
    phone: "+977 9801112233",
    location: "Baneshwor",
    type: "Plastic",
    weight: "5-15",
    date: "16 May",
    timeSlot: "Morning",
    notes: "",
    status: "Pending",
    collector: null,
  },
  {
    id: "GMS12346",
    name: "Sita Thapa",
    phone: "+977 9802223344",
    location: "Kapan",
    type: "Organic",
    weight: "15-30",
    date: "16 May",
    timeSlot: "Midday",
    notes: "",
    status: "On the Way",
    collector: "Rajan Bhandari",
  },
  {
    id: "GMS12347",
    name: "Hari Shrestha",
    phone: "+977 9803334455",
    location: "Lazimpat",
    type: "Metal",
    weight: "lt5",
    date: "16 May",
    timeSlot: "Afternoon",
    notes: "",
    status: "Assigned",
    collector: "Rajan Bhandari",
  },
];

export function RequestsProvider({ children }) {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);

  function addRequest(form) {
    const id = `GMS${nextRequestNumber++}`;
    const newRequest = {
      id,
      name: form.fullName,
      phone: form.phone,
      location: form.address,
      type: form.wasteType,
      weight: form.weight,
      date: todayLabel(),
      timeSlot: form.timeSlot,
      notes: form.notes,
      status: "Pending",
      collector: null,
    };
    setRequests((prev) => [newRequest, ...prev]);
    return id;
  }

  function assignCollector(requestId, collectorName) {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: "Assigned", collector: collectorName }
          : r
      )
    );
  }

  function updateStatus(requestId, status) {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status } : r))
    );
  }

  function getByCollector(collectorName) {
    return requests.filter((r) => r.collector === collectorName);
  }

  function getById(id) {
    return requests.find((r) => r.id === id.toUpperCase());
  }

  const value = useMemo(
    () => ({
      requests,
      addRequest,
      assignCollector,
      updateStatus,
      getByCollector,
      getById,
    }),
    [requests]
  );

  return (
    <RequestsContext.Provider value={value}>
      {children}
    </RequestsContext.Provider>
  );
}

export function useRequests() {
  const ctx = useContext(RequestsContext);
  if (!ctx) throw new Error("useRequests must be used within RequestsProvider");
  return ctx;
}