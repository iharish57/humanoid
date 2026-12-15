const API_BASE = "https://api.humanoid.marketing/api";
const LOCAL_LEADS_KEY = "humanoidLocalLeads";

// Sorting state
let sortState = {
  column: "createdAt",
  direction: "desc", // Default: newest first
};

// Store current leads data for re-sorting
let currentLeadsData = [];
let currentRemoteLeadCount = null;

document.getElementById("refreshBtn").addEventListener("click", () => {
  fetchLeads();
});

function getLocalLeads() {
  try {
    const raw = localStorage.getItem(LOCAL_LEADS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Failed to parse local leads", e);
    return [];
  }
}

function renderLeads(remoteItems) {
  // Store current data for re-sorting
  if (remoteItems !== undefined) {
    currentLeadsData = remoteItems;
  }

  const container = document.getElementById("tableContainer");
  const totalCountEl = document.getElementById("totalCount");
  const lastUpdatedEl = document.getElementById("lastUpdated");

  // First normalize remote data
  const remoteNormalized = (currentLeadsData || []).map((item) => ({
    name: item.name || item.fullName || "—",
    email: item.email || item.mail || "—",
    phone:
      item.phoneNumber ||
      item.phone ||
      item.mobile ||
      item.contactNumber ||
      "—",
    createdAt:
      item.createdAt ||
      item.created_at ||
      item.timestamp ||
      item.createdOn ||
      null,
    id: item.id || item._id || item.uuid || "",
    kind: "remote",
    status: "Lead",
  }));

  const localRaw = getLocalLeads();
  const localNormalized = localRaw.map((item) => ({
    name: item.name || "—",
    email: item.email || "—",
    phone: item.phoneNumber || item.mobile || "—",
    createdAt: item.createdAt || null,
    id: item.id || "",
    kind: "local",
    status:
      item.status === "submitted"
        ? "Submitted (local)"
        : "In progress / dismissed",
  }));

  // De-duplicate by email + phone, preferring remote entries over local
  const dedupedMap = new Map();
  const allOrdered = [...remoteNormalized, ...localNormalized];

  allOrdered.forEach((lead) => {
    const key = `${(lead.email || "").toLowerCase()}|${(
      lead.phone || ""
    ).replace(/\s+/g, "")}`;

    if (!key.trim()) return; // skip entries with no identifiable key

    if (!dedupedMap.has(key)) {
      dedupedMap.set(key, lead);
    }
  });

  let all = Array.from(dedupedMap.values());

  // Sort by createdAt
  all.sort((a, b) => {
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;

    if (sortState.direction === "asc") {
      return dateA - dateB; // Oldest first
    } else {
      return dateB - dateA; // Newest first (default)
    }
  });

  // Add index after sorting
  all = all.map((lead, index) => ({
    ...lead,
    index: index + 1,
  }));

  if (!all.length) {
    container.innerHTML =
      '<div class="empty-state">No users found yet. Once someone starts filling the early access form, they will appear here.</div>';
    totalCountEl.innerHTML = "Total users: <strong>0</strong>";
    lastUpdatedEl.innerHTML = "Last updated: <strong>just now</strong>";
    return;
  }

  const rows = all
    .map((lead) => {
      const createdLabel = lead.createdAt
        ? new Date(lead.createdAt).toLocaleString()
        : "—";

      const statusLabel =
        lead.kind === "remote" ? "Lead" : lead.status || "Local";

      return `
              <tr>
                <td>${lead.index}</td>
                <td>${lead.name}</td>
                <td class="mono">${lead.email}</td>
                <td class="mono">${lead.phone}</td>
                <td class="text-muted">${createdLabel}</td>
                <td class="text-right">
                  <span class="status-pill">
                    <span class="status-dot"></span>
                    ${statusLabel}
                  </span>
                </td>
              </tr>`;
    })
    .join("");

  // Sort indicator for Created at column
  const sortIcon =
    sortState.direction === "asc"
      ? '<span class="sort-icon">↑</span>'
      : '<span class="sort-icon">↓</span>';

  container.innerHTML = `
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th class="sortable" data-column="createdAt">
                  Created at ${sortIcon}
                </th>
                <th class="text-right">Status</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        `;

  // Add click handler for sortable column
  const sortableHeader = container.querySelector(".sortable");
  if (sortableHeader) {
    sortableHeader.style.cursor = "pointer";
    sortableHeader.addEventListener("click", () => {
      // Toggle sort direction
      sortState.direction = sortState.direction === "asc" ? "desc" : "asc";
      // Re-render with new sort (use stored data)
      renderLeads();
    });
  }

  // Total users should reflect remote count API when available
  if (typeof currentRemoteLeadCount === "number") {
    totalCountEl.innerHTML = `Total users: <strong>${currentRemoteLeadCount}</strong>`;
  } else {
    totalCountEl.innerHTML = `Total users: <strong>${all.length}</strong>`;
  }
  lastUpdatedEl.innerHTML = `Last updated: <strong>${new Date().toLocaleTimeString()}</strong>`;
}

async function fetchLeads() {
  const loadingState = document.getElementById("loadingState");
  if (loadingState) {
    loadingState.textContent = "Loading users, please wait…";
  }

  try {
    // Fetch leads list + count in parallel
    const [listRes, countRes] = await Promise.all([
      fetch(`${API_BASE}/user-leads`),
      fetch(`${API_BASE}/user-leads/count`),
    ]);

    // Count is used for the header total (optional if it fails)
    if (countRes.ok) {
      const countData = await countRes.json();
      currentRemoteLeadCount =
        countData?.data?.count ?? countData?.count ?? null;
    } else {
      currentRemoteLeadCount = null;
    }

    if (!listRes.ok) {
      throw new Error("Failed to load leads: " + listRes.status);
    }

    const data = await listRes.json();
    // API shape: { success: true, data: [ ... ], message: string }
    const items =
      Array.isArray(data?.data) && data.data.length
        ? data.data
        : Array.isArray(data)
          ? data
          : Array.isArray(data?.items)
            ? data.items
            : [];

    renderLeads(items);
  } catch (err) {
    console.error(err);
    // Even if remote fails, still show local partial data
    currentRemoteLeadCount = null;
    renderLeads([]);
  }
}

window.addEventListener("load", () => {
  fetchLeads();
});
