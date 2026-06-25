import {
  getAdminQueue,
  getAdminReports,
  getAdminSchoolCode,
  getAdminStats,
  getDepartments,
  getInbox,
  getLetter,
  getSentLetters,
  getSessionProfile,
  getTrendingSongs,
  getWall,
  searchSongs,
} from "../api/pulseApi";
import { enrichDepartments } from "../data/departmentMeta";
import { withUnknownDepartment } from "../constants/departments";
import {
  getDemoInbox,
  getDemoLetter,
  getDemoSentLetters,
  getDemoWallPosts,
} from "../data/demoStore";
import { mockDepartments, mockReports, mockSongs } from "../data/mockData";

export async function fetchSessionProfile() {
  return getSessionProfile();
}

export async function fetchDepartments(apiEnabled: boolean) {
  if (!apiEnabled) {
    return withUnknownDepartment(mockDepartments);
  }
  const data = await getDepartments();
  return withUnknownDepartment(enrichDepartments(data));
}

export async function fetchInbox(apiEnabled: boolean, filter: string) {
  if (!apiEnabled) {
    return getDemoInbox(filter as "all" | "unread");
  }
  const data = await getInbox(filter);
  return {
    letters: data.needsDepartment ? [] : data.letters,
    needsDepartment: Boolean(data.needsDepartment),
  };
}

export async function fetchSentLetters(apiEnabled: boolean) {
  if (!apiEnabled) {
    return { letters: getDemoSentLetters() };
  }
  return getSentLetters();
}

export async function fetchLetter(apiEnabled: boolean, id: string) {
  if (!apiEnabled) {
    return getDemoLetter(id) ?? null;
  }
  if (!id) return null;
  return getLetter(id);
}

export async function fetchWall(
  apiEnabled: boolean,
  sort: string,
  departmentId?: string | null
) {
  if (!apiEnabled) {
    const all = getDemoWallPosts();
    const posts = departmentId ? all.filter((p) => p.recipientId === departmentId) : all;
    return { posts };
  }
  return getWall(sort, departmentId ?? undefined);
}

export async function fetchTrendingSongs(apiEnabled: boolean) {
  if (!apiEnabled) return mockSongs;
  return getTrendingSongs();
}

export async function fetchSearchSongs(apiEnabled: boolean, query: string) {
  const trimmed = query.trim();
  if (!apiEnabled) {
    const q = trimmed.toLowerCase();
    return mockSongs.filter(
      (s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );
  }
  return searchSongs(trimmed);
}

export async function fetchAdminStats(apiEnabled: boolean) {
  if (!apiEnabled) {
    return {
      pendingFlags: mockReports.filter((r) => r.status === "pending").length,
      reportedLetters: mockReports.length,
      activeUsersToday: 47,
      publicWallPosts: 12,
    };
  }
  const data = await getAdminStats();
  return {
    pendingFlags: data.pendingFlags,
    reportedLetters: data.reportedLetters,
    activeUsersToday: data.activeUsersToday,
    publicWallPosts: data.publicWallPosts,
  };
}

export async function fetchAdminQueue(apiEnabled: boolean) {
  if (!apiEnabled) {
    return [
      {
        preview: '"You\'re so ugly no one would ever..."',
        time: "1 hour ago",
        status: "pending",
        id: "",
      },
      {
        preview: '"Meet me behind the gym after class..."',
        time: "3 hours ago",
        status: "pending",
        id: "",
      },
      {
        preview: '"Check out this link for free stuff..."',
        time: "1 day ago",
        status: "reviewed",
        id: "",
      },
    ];
  }
  const data = await getAdminQueue();
  return data.items.slice(0, 5).map((item) => ({
    id: item.id,
    preview: `"${item.message.slice(0, 60)}..."`,
    time: new Date(item.created_at).toLocaleDateString(),
    status: item.status,
  }));
}

export async function fetchAdminSchoolCode(apiEnabled: boolean) {
  if (!apiEnabled) {
    return { accessCode: "DEMO", schoolName: "Demo School" };
  }
  return getAdminSchoolCode();
}

export async function fetchAdminReports(apiEnabled: boolean, status: string) {
  if (!apiEnabled) {
    return { reports: mockReports };
  }
  const apiStatus = status === "pending" ? "pending" : status;
  return getAdminReports(apiStatus);
}
